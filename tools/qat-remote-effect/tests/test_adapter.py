from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from qat_remote_effect.adapter import RemoteEffectAdapter  # noqa: E402
from qat_remote_effect.canonical import (  # noqa: E402
    build_dispatch_body,
    build_dispatch_headers,
    canonical_json,
    payload_digest,
)
from qat_remote_effect.mock_surface import MockRemoteSurface  # noqa: E402
from qat_remote_effect.store import (  # noqa: E402
    ApprovalError,
    IdempotencyKeyConflict,
    ReconcileRequired,
)
from qat_remote_effect.transport import HttpTransport  # noqa: E402


class SimulatedCrash(BaseException):
    """Simulated abrupt mediator termination (not an ordinary Exception)."""


class SpyTransport:
    def __init__(self, inner, state_dir, action_id, approval_id):
        self.inner = inner
        self.state_dir = Path(state_dir)
        self.action_id = action_id
        self.approval_id = approval_id
        self.events_at_send = None
        self.snapshot_at_send = None
        self.approval_at_send = None

    def observe(self, *args, **kwargs):
        return self.inner.observe(*args, **kwargs)

    def lookup_by_key(self, *args, **kwargs):
        return self.inner.lookup_by_key(*args, **kwargs)

    def post_effect(self, headers, body):
        ledger = self.state_dir / "ledger.jsonl"
        self.events_at_send = [
            json.loads(line)
            for line in ledger.read_text(encoding="utf-8").splitlines()
            if line.strip()
        ]
        self.snapshot_at_send = json.loads(
            (self.state_dir / "actions" / f"{self.action_id}.json").read_text(
                encoding="utf-8"
            )
        )
        self.approval_at_send = json.loads(
            (self.state_dir / "approvals" / f"{self.approval_id}.json").read_text(
                encoding="utf-8"
            )
        )
        return self.inner.post_effect(headers, body)


class CrashAfterSendTransport:
    def __init__(self, inner):
        self.inner = inner
        self.response_status = None

    def observe(self, *args, **kwargs):
        return self.inner.observe(*args, **kwargs)

    def lookup_by_key(self, *args, **kwargs):
        return self.inner.lookup_by_key(*args, **kwargs)

    def post_effect(self, headers, body):
        response = self.inner.post_effect(headers, body)
        self.response_status = response.status
        raise SimulatedCrash("crash after HTTP send, before dispatch receipt persists")


class CrashBeforeSendTransport:
    def __init__(self, inner):
        self.inner = inner

    def observe(self, *args, **kwargs):
        return self.inner.observe(*args, **kwargs)

    def lookup_by_key(self, *args, **kwargs):
        return self.inner.lookup_by_key(*args, **kwargs)

    def post_effect(self, headers, body):
        raise SimulatedCrash("crash before HTTP POST send, after in-flight persists")


class LookupRecordingTransport:
    """Record the key-lookup responses reconcile already requests."""

    def __init__(self, inner):
        self.inner = inner
        self.lookups = []

    def observe(self, *args, **kwargs):
        return self.inner.observe(*args, **kwargs)

    def lookup_by_key(self, idempotency_key):
        response = self.inner.lookup_by_key(idempotency_key)
        data = response.json_or_none() if response.status == 200 else None
        data = data if isinstance(data, dict) else {}
        self.lookups.append(
            {
                "status": response.status,
                "found": data.get("found"),
                "effect": data.get("effect"),
            }
        )
        return response

    def post_effect(self, headers, body):
        return self.inner.post_effect(headers, body)


class RaceTransport:
    """After the first independent observe (pre-state), inject another writer."""

    def __init__(self, inner, mock, namespace, key, payload):
        self.inner = inner
        self.mock = mock
        self.namespace = namespace
        self.key = key
        self.payload = payload
        self.raced = False

    def observe(self, namespace, key, **kwargs):
        response = self.inner.observe(namespace, key, **kwargs)
        if not self.raced:
            self.raced = True
            self.mock.concurrent_write(
                self.namespace, self.key, self.payload, writer="race-writer"
            )
        return response

    def lookup_by_key(self, *args, **kwargs):
        return self.inner.lookup_by_key(*args, **kwargs)

    def post_effect(self, headers, body):
        return self.inner.post_effect(headers, body)


class AdapterIntegrationTests(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.tmp = Path(self._tmp.name)
        self.mock = MockRemoteSurface().start()
        self.addCleanup(self.mock.stop)
        self.state_dir = self.tmp / "state"
        self.adapter = RemoteEffectAdapter(self.state_dir, timeout=0.15)

    def request(
        self,
        *,
        payload=None,
        key="item-001",
        namespace="fixture",
        action_id=None,
        idempotency_key=None,
        base_url=None,
        account_ref="acct_fixture",
        tenant_ref="tenant_fixture",
    ):
        req = {
            "base_url": base_url or self.mock.base_url,
            "account_ref": account_ref,
            "tenant_ref": tenant_ref,
            "target": {"namespace": namespace, "key": key},
            "payload": {"message": "hello"} if payload is None else payload,
        }
        if action_id is not None:
            req["action_id"] = action_id
        if idempotency_key is not None:
            req["idempotency_key"] = idempotency_key
        return req

    def prepare_approved(
        self, adapter=None, approve=True, ttl_seconds=300.0, **request_kwargs
    ):
        adapter = adapter or self.adapter
        snapshot = adapter.prepare(self.request(**request_kwargs))
        approval_id = None
        if approve:
            approval_id = adapter.approve(
                snapshot["action_id"], ttl_seconds=ttl_seconds
            )["approval_id"]
        return snapshot["action_id"], approval_id, snapshot

    def event_types(self, action_id, store=None):
        store = store or self.adapter.store
        return [e["type"] for e in store.events(action_id)]

    def test_in_flight_persisted_before_send_and_happy_path_done(self):
        action_id, approval_id, _ = self.prepare_approved()
        inner = HttpTransport(self.mock.base_url, timeout=0.15)
        spy = SpyTransport(inner, self.state_dir, action_id, approval_id)
        adapter = RemoteEffectAdapter(self.state_dir, transport=spy, timeout=0.15)

        result = adapter.dispatch(action_id, approval_id)

        # At the send boundary (inside transport.post_effect) the in-flight
        # record and consumed approval were already fsynced on disk.
        self.assertIsNotNone(spy.events_at_send)
        send_types = [e["type"] for e in spy.events_at_send]
        self.assertEqual(
            send_types,
            [
                "action_prepared",
                "approval_created",
                "pre_state_observed",
                "approval_consumed",
                "in_flight",
            ],
        )
        self.assertEqual(spy.snapshot_at_send["status"], "in_flight")
        self.assertEqual(spy.snapshot_at_send["in_flight"]["attempt"], 1)
        self.assertEqual(
            spy.snapshot_at_send["in_flight"]["idempotency_key"],
            spy.snapshot_at_send["idempotency_key"],
        )
        self.assertIsNotNone(spy.approval_at_send["consumed_at"])
        self.assertEqual(spy.approval_at_send["consumed_attempt"], 1)

        self.assertEqual(result["outcome"], "done")
        self.assertEqual(result["postcondition_result"], "satisfied")
        self.assertEqual(result["label"], "effect_attributed")
        self.assertEqual(result["freshness_basis"], "provider_echo")
        self.assertEqual(result["status"], "done")
        self.assertEqual(result["attempt"], 1)
        anchor = result["effect"]["causal_anchor"]
        self.assertEqual(result["evidence"]["observed_anchor"], anchor)
        self.assertEqual(result["evidence"]["expected_anchor"], anchor)
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 1)
        self.assertEqual(
            [entry["route"] for entry in self.mock.request_log],
            ["observer", "dispatch", "observer"],
        )
        self.assertEqual(self.mock.observer_count, 2)
        types = self.event_types(action_id)
        self.assertEqual(
            types,
            [
                "action_prepared",
                "approval_created",
                "pre_state_observed",
                "approval_consumed",
                "in_flight",
                "dispatch_receipt",
                "outcome_recorded",
            ],
        )
        snapshot = self.adapter.status(action_id)
        self.assertEqual(snapshot["status"], "done")
        self.assertEqual(snapshot["result"]["label"], "effect_attributed")

    def test_crash_after_send_reconciles_done_without_blind_retry(self):
        action_id, approval_id, _ = self.prepare_approved()
        inner = HttpTransport(self.mock.base_url, timeout=0.15)
        crashing_transport = CrashAfterSendTransport(inner)
        crash_adapter = RemoteEffectAdapter(
            self.state_dir, transport=crashing_transport, timeout=0.15
        )

        with self.assertRaises(SimulatedCrash):
            crash_adapter.dispatch(action_id, approval_id)

        self.assertEqual(crashing_transport.response_status, 201)
        snapshot = self.adapter.status(action_id)
        self.assertEqual(snapshot["status"], "in_flight")
        self.assertIsNone(snapshot["dispatch_receipt"])
        self.assertEqual(snapshot["attempt"], 1)
        self.assertEqual(snapshot["in_flight"]["attempt"], 1)
        approval_file = self.adapter.store.load_approval(approval_id)
        self.assertIsNotNone(approval_file["consumed_at"])
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 1)
        original_effect = self.mock.effects_history[0]

        # No blind retry: dispatch refuses while the crash window is unresolved.
        with self.assertRaises(ReconcileRequired):
            self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(self.mock.post_count, 1)

        reconciled = self.adapter.reconcile(action_id)
        self.assertEqual(reconciled["outcome"], "done")
        self.assertEqual(reconciled["postcondition_result"], "satisfied")
        self.assertEqual(reconciled["label"], "effect_attributed")
        self.assertEqual(reconciled["effect"]["effect_id"], original_effect["effect_id"])
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 1)
        self.assertEqual(self.mock.lookup_count, 1)
        self.assertIn("reconcile_observed", self.event_types(action_id))

        # The approval consumed at the first dispatch boundary stays spent.
        with self.assertRaises(ApprovalError) as ctx:
            self.adapter.retry(action_id, approval_id)
        self.assertEqual(ctx.exception.details()["reason"], "approval_already_consumed")

        fresh_approval = self.adapter.approve(action_id)["approval_id"]
        retried = self.adapter.retry(action_id, fresh_approval)
        self.assertEqual(retried["outcome"], "done")
        self.assertTrue(retried["already_done_without_dispatch"])
        self.assertEqual(retried["effect"]["effect_id"], original_effect["effect_id"])
        self.assertEqual(self.mock.post_count, 1)
        self.assertIsNone(
            self.adapter.store.load_approval(fresh_approval)["consumed_at"]
        )

    def test_timeout_after_commit_returns_unknown_then_reconcile_done(self):
        self.adapter = RemoteEffectAdapter(self.state_dir, timeout=0.12)
        self.mock.arm_fault("timeout_after_commit", delay=0.5)
        action_id, approval_id, _ = self.prepare_approved()

        result = self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(result["outcome"], "unknown")
        self.assertEqual(result["postcondition_result"], "indeterminate")
        self.assertEqual(result["label"], "dispatch_timeout_unknown")
        self.assertTrue(result["needs_reconcile"])
        self.assertEqual(result["status"], "unknown_pending_reconcile")
        self.assertIsNone(result["freshness_basis"])
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 1)
        original = self.mock.effects_history[0]
        self.assertIsNotNone(
            self.adapter.store.load_approval(approval_id)["consumed_at"]
        )

        with self.assertRaises(ReconcileRequired):
            self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(self.mock.post_count, 1)

        reconciled = self.adapter.reconcile(action_id)
        self.assertEqual(reconciled["outcome"], "done")
        self.assertEqual(reconciled["effect"]["effect_id"], original["effect_id"])
        self.assertEqual(reconciled["freshness_basis"], "provider_echo")
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.lookup_count, 1)
        self.assertEqual(
            [entry["route"] for entry in self.mock.request_log],
            ["observer", "dispatch", "lookup", "observer"],
        )
        types = self.event_types(action_id)
        self.assertIn("dispatch_transport_error", types)
        self.assertIn("reconcile_observed", types)
        self.assertEqual(types[-1], "outcome_recorded")

    def test_retry_after_timeout_reconciles_to_original_effect_without_second_post(self):
        self.adapter = RemoteEffectAdapter(self.state_dir, timeout=0.12)
        self.mock.arm_fault("timeout_after_commit", delay=0.5)
        action_id, approval_id, _ = self.prepare_approved()
        result = self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(result["outcome"], "unknown")
        original = self.mock.effects_history[0]

        fresh_approval = self.adapter.approve(action_id)["approval_id"]
        retried = self.adapter.retry(action_id, fresh_approval)
        self.assertEqual(retried["outcome"], "done")
        self.assertEqual(retried["postcondition_result"], "satisfied")
        self.assertTrue(retried["reconciled_without_retry"])
        self.assertEqual(retried["effect"]["effect_id"], original["effect_id"])
        self.assertEqual(retried["effect"]["causal_anchor"], original["causal_anchor"])
        # The "retry" returned the original effect; no duplicate POST occurred.
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 1)
        self.assertIsNone(
            self.adapter.store.load_approval(fresh_approval)["consumed_at"]
        )
        with self.assertRaises(ApprovalError) as ctx:
            self.adapter.retry(action_id, approval_id)
        self.assertEqual(ctx.exception.details()["reason"], "approval_already_consumed")

    def test_failed_unchanged_then_explicit_retry_same_key_digest_succeeds_once(self):
        self.mock.arm_fault("http_503")
        action_id, approval_id, snap = self.prepare_approved()
        first = self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(first["outcome"], "unknown")
        self.assertEqual(first["label"], "server_error_unknown")
        self.assertEqual(first["status"], "unknown_pending_reconcile")
        self.assertTrue(first["needs_reconcile"])
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 0)

        reconciled = self.adapter.reconcile(action_id)
        self.assertEqual(reconciled["outcome"], "failed")
        self.assertEqual(reconciled["postcondition_result"], "unchanged")
        self.assertEqual(reconciled["label"], "reconciled_no_effect_unchanged")
        self.assertIn("nothing is recorded under", reconciled["reason"])
        self.assertEqual(reconciled["status"], "failed")
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 0)

        fresh_approval = self.adapter.approve(action_id)["approval_id"]
        retried = self.adapter.retry(action_id, fresh_approval)
        self.assertEqual(retried["outcome"], "done")
        self.assertEqual(retried["attempt"], 2)
        self.assertEqual(retried["idempotency_key"], snap["idempotency_key"])
        self.assertEqual(retried["payload_digest"], snap["payload_digest"])
        self.assertEqual(self.mock.post_count, 2)
        self.assertEqual(self.mock.effect_count, 1)
        types = self.event_types(action_id)
        self.assertEqual(types.count("in_flight"), 2)
        self.assertEqual(types.count("approval_consumed"), 2)
        for approval in (approval_id, fresh_approval):
            self.assertIsNotNone(
                self.adapter.store.load_approval(approval)["consumed_at"]
            )

    def test_duplicate_same_key_and_digest_returns_original_effect(self):
        action_id, _approval_id, snapshot = self.prepare_approved(
            approve=False,
            action_id="act_duplicate_0001",
            idempotency_key="idem_duplicate_same_0001",
            payload={"message": "duplicate test"},
        )
        body = canonical_json(build_dispatch_body(snapshot))
        headers = build_dispatch_headers(snapshot, expected_sequence=0)
        transport = HttpTransport(self.mock.base_url, timeout=1.0)

        first = transport.post_effect(headers, body)
        second = transport.post_effect(headers, body)
        first_json = first.json_or_none()
        second_json = second.json_or_none()
        self.assertEqual(first.status, 201)
        self.assertFalse(first_json["deduplicated"])
        self.assertEqual(second.status, 200)
        self.assertTrue(second_json["deduplicated"])
        self.assertEqual(second_json["effect"], first_json["effect"])
        self.assertEqual(self.mock.post_count, 2)
        self.assertEqual(self.mock.effect_count, 1)
        self.assertEqual(self.mock.duplicate_hits, 1)
        self.assertEqual(self.mock.state_snapshot("fixture", "item-001")["content_hash"],
                         payload_digest({"message": "duplicate test"}))
        self.assertEqual(action_id, snapshot["action_id"])

    def test_same_key_different_digest_refused_local_and_remote(self):
        key = "idem_conflict_test_0001"
        payload_a = {"message": "alpha"}
        payload_b = {"message": "beta"}
        self.prepare_approved(
            approve=False,
            action_id="act_conflict_local_1",
            idempotency_key=key,
            payload=payload_a,
        )
        with self.assertRaises(IdempotencyKeyConflict) as ctx:
            self.adapter.prepare(
                self.request(
                    action_id="act_conflict_local_2",
                    idempotency_key=key,
                    payload=payload_b,
                )
            )
        local_details = ctx.exception.details()
        self.assertEqual(local_details["mismatched"], "payload_digest")
        self.assertEqual(local_details["source"], "local")

        dir_a = self.tmp / "state-a"
        dir_b = self.tmp / "state-b"
        adapter_a = RemoteEffectAdapter(dir_a, timeout=0.15)
        adapter_b = RemoteEffectAdapter(dir_b, timeout=0.15)
        act_a, apr_a, snap_a = self.prepare_approved(
            adapter=adapter_a,
            action_id="act_conflict_remote_a",
            idempotency_key=key,
            payload=payload_a,
        )
        done_a = adapter_a.dispatch(act_a, apr_a)
        self.assertEqual(done_a["outcome"], "done")
        digest_a = snap_a["payload_digest"]

        act_b, apr_b, snap_b = self.prepare_approved(
            adapter=adapter_b,
            action_id="act_conflict_remote_b",
            idempotency_key=key,
            payload=payload_b,
        )
        digest_b = snap_b["payload_digest"]
        self.assertNotEqual(digest_a, digest_b)
        refused = adapter_b.dispatch(act_b, apr_b)
        self.assertEqual(refused["outcome"], "refused")
        self.assertEqual(refused["postcondition_result"], "unchanged")
        self.assertEqual(refused["label"], "idempotency_key_payload_conflict")
        self.assertEqual(refused["mismatched"], "payload_digest")
        self.assertEqual(refused["stored_payload_digest"], digest_a)
        self.assertEqual(refused["received_payload_digest"], digest_b)
        self.assertEqual(refused["freshness_basis"], "provider_echo")
        self.assertEqual(self.mock.post_count, 2)
        self.assertEqual(self.mock.effect_count, 1)
        self.assertEqual(
            self.mock.state_snapshot("fixture", "item-001")["content_hash"], digest_a
        )

    def test_concurrent_writer_identical_content_without_anchor_is_unattributed(self):
        self.mock.arm_fault("http_503")
        action_id, approval_id, _ = self.prepare_approved(
            payload={"message": "identical content"}
        )
        first = self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(first["outcome"], "unknown")
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 0)

        other = self.mock.concurrent_write(
            "fixture", "item-001", {"message": "identical content"}, writer="other-writer"
        )
        self.assertEqual(self.mock.effect_count, 1)

        reconciled = self.adapter.reconcile(action_id)
        self.assertEqual(reconciled["outcome"], "unknown")
        self.assertEqual(reconciled["postcondition_result"], "indeterminate")
        self.assertEqual(reconciled["label"], "effect_observed_unattributed")
        self.assertEqual(
            reconciled["attribution"], "effect_observed_unattributed"
        )
        self.assertEqual(reconciled["freshness_basis"], "provider_echo")
        self.assertFalse(reconciled["needs_reconcile"])
        self.assertEqual(reconciled["status"], "unknown")
        self.assertEqual(
            reconciled["evidence"]["observed_anchor"], other["causal_anchor"]
        )
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 1)

    def test_post_commit_identical_overwrite_is_unattributed(self):
        self.mock.arm_fault("overwrite_after_commit", use_same_payload=True)
        action_id, approval_id, _ = self.prepare_approved(
            payload={"message": "same after commit"}
        )
        result = self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(result["outcome"], "unknown")
        self.assertEqual(result["postcondition_result"], "indeterminate")
        self.assertEqual(result["label"], "effect_observed_unattributed")
        self.assertEqual(result["attribution"], "effect_observed_unattributed")
        self.assertEqual(result["status"], "unknown")
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 2)
        ours = self.mock.effects_history[0]
        theirs = self.mock.effects_history[1]
        self.assertEqual(result["effect"]["effect_id"], ours["effect_id"])
        self.assertEqual(result["evidence"]["expected_anchor"], ours["causal_anchor"])
        self.assertEqual(result["evidence"]["observed_anchor"], theirs["causal_anchor"])
        self.assertNotEqual(ours["causal_anchor"], theirs["causal_anchor"])

    def test_lookup_outage_recovers_found_write_not_current_attribution(self):
        payload_x = {"message": "synthetic-blue"}
        inner = HttpTransport(self.mock.base_url, timeout=1.0)
        crashing = CrashAfterSendTransport(inner)
        writer_a = RemoteEffectAdapter(
            self.state_dir, transport=crashing, timeout=1.0
        )
        action_id, approval_id, _ = self.prepare_approved(
            adapter=writer_a, payload=payload_x
        )

        # A writes X (HTTP 201) and exits before the receipt is persisted.
        with self.assertRaises(SimulatedCrash):
            writer_a.dispatch(action_id, approval_id)
        self.assertEqual(crashing.response_status, 201)
        durable = self.adapter.status(action_id)
        self.assertEqual(durable["status"], "in_flight")
        self.assertIsNone(durable["dispatch_receipt"])
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 1)
        effect_a = self.mock.effects_history[0]
        self.assertEqual(effect_a["action_id"], action_id)

        # B writes X afterwards, so the current version is B's at sequence 2.
        effect_b = self.mock.concurrent_write(
            "fixture", "item-001", payload_x, writer="writer-b"
        )
        self.assertEqual(effect_b["sequence"], 2)
        self.assertEqual(self.mock.post_count, 1)

        lookup_transport = LookupRecordingTransport(
            HttpTransport(self.mock.base_url, timeout=1.0)
        )
        recovered = RemoteEffectAdapter(
            self.state_dir, transport=lookup_transport, timeout=1.0
        )

        # First key lookup returns 503; that attempt answers neither question.
        self.mock.arm_fault("fail_lookup", status=503)
        posts_before = self.mock.post_count
        failed = recovered.reconcile(action_id)
        self.assertEqual(failed["outcome"], "unknown")
        self.assertEqual(failed["postcondition_result"], "indeterminate")
        self.assertEqual(failed["label"], "reconcile_lookup_failed")
        self.assertEqual(failed["status"], "unknown_pending_reconcile")
        self.assertTrue(failed["needs_reconcile"])
        self.assertIsNone(failed["freshness_basis"])
        self.assertIn("503", failed["evidence"]["lookup_error"])
        self.assertNotIn("lookup_found", failed["evidence"])
        self.assertIsNone(failed.get("effect"))
        self.assertEqual(lookup_transport.lookups[0]["status"], 503)
        self.assertEqual(self.mock.lookup_count, 1)
        self.assertEqual(self.mock.post_count, posts_before)

        # Next reconcile recovers once the lookup outage clears.
        result = recovered.reconcile(action_id)

        # (a) Did the provider record A's write? Key lookup says found.
        self.assertEqual(lookup_transport.lookups[-1]["status"], 200)
        self.assertIs(lookup_transport.lookups[-1]["found"], True)
        self.assertEqual(lookup_transport.lookups[-1]["effect"], effect_a)
        self.assertEqual(result["effect"]["effect_id"], effect_a["effect_id"])
        self.assertEqual(result["effect"]["action_id"], action_id)

        # (b) Does the current version belong to A? No, it is B's version.
        current = self.mock.state_snapshot("fixture", "item-001")
        self.assertEqual(current["effect_id"], effect_b["effect_id"])
        self.assertEqual(current["causal_anchor"], effect_b["causal_anchor"])
        self.assertNotEqual(current["action_id"], action_id)
        self.assertEqual(current["content_hash"], payload_digest(payload_x))
        self.assertEqual(current["sequence"], 2)
        self.assertEqual(result["outcome"], "unknown")
        self.assertEqual(result["postcondition_result"], "indeterminate")
        self.assertEqual(result["label"], "effect_observed_unattributed")
        self.assertEqual(result["attribution"], "effect_observed_unattributed")
        self.assertNotIn("nothing is recorded under", result["reason"])
        self.assertEqual(
            result["evidence"]["expected_anchor"], effect_a["causal_anchor"]
        )
        self.assertEqual(
            result["evidence"]["observed_anchor"], effect_b["causal_anchor"]
        )
        self.assertEqual(result["evidence"]["expected_action_id"], action_id)
        self.assertEqual(
            result["evidence"]["observed_action_id"], current["action_id"]
        )
        self.assertNotEqual(
            result["evidence"]["observed_action_id"], action_id
        )

        # Zero extra POSTs across both reconciliations.
        self.assertEqual(self.mock.post_count, posts_before)
        self.assertEqual(self.mock.lookup_count, 2)
        self.assertEqual(self.mock.effect_count, 2)

    def test_lookup_outage_recovers_absent_write_not_current_attribution(self):
        payload_x = {"message": "synthetic-blue"}
        payload_y = {"message": "synthetic-orange"}
        inner = HttpTransport(self.mock.base_url, timeout=1.0)
        writer_a = RemoteEffectAdapter(
            self.state_dir,
            transport=CrashBeforeSendTransport(inner),
            timeout=1.0,
        )
        action_id, approval_id, snap = self.prepare_approved(
            adapter=writer_a, payload=payload_x
        )

        # A persists in-flight and exits before POST; the server gets nothing.
        with self.assertRaises(SimulatedCrash):
            writer_a.dispatch(action_id, approval_id)
        durable = self.adapter.status(action_id)
        self.assertEqual(durable["status"], "in_flight")
        self.assertIsNone(durable["dispatch_receipt"])
        self.assertEqual(self.mock.post_count, 0)
        self.assertEqual(self.mock.effect_count, 0)

        # B writes Y then X, leaving X at sequence 2 with B's anchor.
        effect_b_y = self.mock.concurrent_write(
            "fixture", "item-001", payload_y, writer="writer-b"
        )
        effect_b_x = self.mock.concurrent_write(
            "fixture", "item-001", payload_x, writer="writer-b"
        )
        self.assertEqual(effect_b_y["sequence"], 1)
        self.assertEqual(effect_b_x["sequence"], 2)
        self.assertEqual(self.mock.post_count, 0)

        lookup_transport = LookupRecordingTransport(
            HttpTransport(self.mock.base_url, timeout=1.0)
        )
        recovered = RemoteEffectAdapter(
            self.state_dir, transport=lookup_transport, timeout=1.0
        )

        # First key lookup returns 503; that attempt answers neither question.
        self.mock.arm_fault("fail_lookup", status=503)
        posts_before = self.mock.post_count
        failed = recovered.reconcile(action_id)
        self.assertEqual(failed["outcome"], "unknown")
        self.assertEqual(failed["postcondition_result"], "indeterminate")
        self.assertEqual(failed["label"], "reconcile_lookup_failed")
        self.assertEqual(failed["status"], "unknown_pending_reconcile")
        self.assertTrue(failed["needs_reconcile"])
        self.assertIsNone(failed["freshness_basis"])
        self.assertIn("503", failed["evidence"]["lookup_error"])
        self.assertNotIn("lookup_found", failed["evidence"])
        self.assertIsNone(failed.get("effect"))
        self.assertEqual(lookup_transport.lookups[0]["status"], 503)
        self.assertEqual(self.mock.lookup_count, 1)
        self.assertEqual(self.mock.post_count, posts_before)

        # Next reconcile recovers once the lookup outage clears.
        result = recovered.reconcile(action_id)

        # (a) Did the provider record A's write? Key lookup says absent.
        self.assertEqual(lookup_transport.lookups[-1]["status"], 200)
        self.assertIs(lookup_transport.lookups[-1]["found"], False)
        self.assertIsNone(lookup_transport.lookups[-1]["effect"])
        self.assertFalse(result["evidence"]["lookup_found"])
        self.assertIsNone(result.get("effect"))
        self.assertTrue(
            result["reason"].startswith(
                f"nothing is recorded under idempotency key "
                f"{snap['idempotency_key']!r}"
            ),
            result["reason"],
        )
        self.assertEqual(
            self.adapter.status(action_id)["result"]["reason"], result["reason"]
        )

        # (b) Does the current version belong to A? No, it is B's version.
        current = self.mock.state_snapshot("fixture", "item-001")
        self.assertEqual(current["effect_id"], effect_b_x["effect_id"])
        self.assertEqual(current["causal_anchor"], effect_b_x["causal_anchor"])
        self.assertNotEqual(current["action_id"], action_id)
        self.assertEqual(current["content_hash"], payload_digest(payload_x))
        self.assertEqual(current["sequence"], 2)
        self.assertEqual(result["outcome"], "unknown")
        self.assertEqual(result["postcondition_result"], "indeterminate")
        self.assertEqual(result["label"], "effect_observed_unattributed")
        self.assertEqual(result["attribution"], "effect_observed_unattributed")
        self.assertEqual(
            result["evidence"]["observed_anchor"], effect_b_x["causal_anchor"]
        )
        self.assertEqual(
            result["evidence"]["observed_content_hash"],
            payload_digest(payload_x),
        )
        self.assertEqual(
            result["evidence"]["observed_anchor"], current["causal_anchor"]
        )

        # Zero extra POSTs across both reconciliations.
        self.assertEqual(self.mock.post_count, posts_before)
        self.assertEqual(self.mock.lookup_count, 2)
        self.assertEqual(self.mock.effect_count, 2)

    def test_stale_cached_post_observation_rejected_then_reconcile_done(self):
        self.mock.arm_fault("stale_post_observation", mode="cached_pre")
        action_id, approval_id, _ = self.prepare_approved()
        result = self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(result["outcome"], "unknown")
        self.assertEqual(result["postcondition_result"], "indeterminate")
        self.assertEqual(result["label"], "observation_rejected")
        self.assertIn(
            result["rejection_code"],
            {
                "observation_id_reused",
                "nonce_reused",
                "observation_nonce_mismatch",
                "observation_stale_before_dispatch",
            },
        )
        self.assertTrue(result["needs_reconcile"])
        self.assertEqual(result["status"], "unknown_pending_reconcile")
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 1)
        self.assertTrue(any(e.get("stale_injected") for e in self.mock.request_log))

        reconciled = self.adapter.reconcile(action_id)
        self.assertEqual(reconciled["outcome"], "done")
        self.assertEqual(reconciled["label"], "effect_attributed")
        self.assertEqual(self.mock.post_count, 1)

    def test_post_commit_different_overwrite_is_failed_divergent(self):
        self.mock.arm_fault(
            "overwrite_after_commit",
            use_same_payload=False,
            payload={"message": "different concurrent content"},
        )
        action_id, approval_id, _ = self.prepare_approved()
        result = self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(result["outcome"], "failed")
        self.assertEqual(result["postcondition_result"], "divergent")
        self.assertEqual(result["label"], "effect_divergent")
        self.assertEqual(result["freshness_basis"], "provider_echo")
        self.assertEqual(result["status"], "failed")
        self.assertEqual(self.mock.effect_count, 2)

    def test_predicate_already_true_before_dispatch_is_refused_without_send(self):
        payload = {"message": "already here"}
        self.mock.concurrent_write(
            "fixture", "item-001", payload, writer="preexisting-writer"
        )
        action_id, approval_id, _ = self.prepare_approved(payload=payload)
        result = self.adapter.dispatch(action_id, approval_id)
        self.assertEqual(result["outcome"], "refused")
        self.assertEqual(result["postcondition_result"], "unchanged")
        self.assertEqual(result["label"], "predicate_already_true_before_dispatch")
        self.assertEqual(result["status"], "refused")
        self.assertEqual(result["attempt"], 0)
        self.assertEqual(self.mock.post_count, 0)
        self.assertEqual(self.mock.observer_count, 1)
        self.assertEqual(self.mock.effect_count, 1)
        self.assertIsNone(
            self.adapter.store.load_approval(approval_id)["consumed_at"]
        )
        types = self.event_types(action_id)
        self.assertNotIn("in_flight", types)
        self.assertNotIn("approval_consumed", types)
        self.assertEqual(types[-1], "outcome_recorded")

    def test_expired_and_tampered_approvals_rejected_before_send(self):
        action_id, expired_id, _ = self.prepare_approved(ttl_seconds=0.0)
        with self.assertRaises(ApprovalError) as ctx:
            self.adapter.dispatch(action_id, expired_id)
        self.assertEqual(ctx.exception.details()["reason"], "approval_expired")
        self.assertEqual(self.mock.post_count, 0)
        self.assertEqual(self.mock.observer_count, 0)
        self.assertNotIn("in_flight", self.event_types(action_id))

        tampered_id = self.adapter.approve(action_id)["approval_id"]
        path = self.adapter.store.approval_path(tampered_id)
        data = json.loads(path.read_text(encoding="utf-8"))
        data["envelope_digest"] = "e" * 64
        path.write_text(json.dumps(data), encoding="utf-8")
        with self.assertRaises(ApprovalError) as ctx:
            self.adapter.dispatch(action_id, tampered_id)
        details = ctx.exception.details()
        self.assertEqual(details["reason"], "approval_envelope_digest_mismatch")
        self.assertEqual(details["mismatched"], "envelope_digest")
        self.assertEqual(self.mock.post_count, 0)
        self.assertEqual(self.mock.observer_count, 0)
        self.assertNotIn("in_flight", self.event_types(action_id))

    def test_precondition_race_returns_precondition_conflict_unknown(self):
        action_id, approval_id, _ = self.prepare_approved()
        inner = HttpTransport(self.mock.base_url, timeout=0.15)
        transport = RaceTransport(
            inner,
            self.mock,
            "fixture",
            "item-001",
            {"message": "raced by another writer"},
        )
        adapter = RemoteEffectAdapter(self.state_dir, transport=transport, timeout=0.15)
        result = adapter.dispatch(action_id, approval_id)
        self.assertEqual(result["outcome"], "unknown")
        self.assertEqual(result["postcondition_result"], "indeterminate")
        self.assertEqual(result["label"], "precondition_conflict")
        self.assertTrue(result["needs_reconcile"])
        self.assertEqual(result["status"], "unknown_pending_reconcile")
        self.assertEqual(self.mock.post_count, 1)
        self.assertEqual(self.mock.effect_count, 1)  # race writer only

        reconciled = self.adapter.reconcile(action_id)
        self.assertEqual(reconciled["outcome"], "failed")
        self.assertEqual(reconciled["postcondition_result"], "divergent")
        self.assertEqual(reconciled["label"], "reconciled_effect_divergent")
        self.assertEqual(self.mock.post_count, 1)


if __name__ == "__main__":
    unittest.main()
