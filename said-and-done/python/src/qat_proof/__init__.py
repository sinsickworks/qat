"""What your AI agent changed and did not say.

from qat_proof import watch

with watch("my/project") as it:
    answer = agent.run("Raise the timeout to 30 seconds.")
    it.report(answer)

print(it.result)
it.result.not_said      # ["notes.txt", "src/client.js"]
"""

__version__ = "0.1.0"

from .compare import RULES, compare
from .record import own_key, passing_key
from .session import Result, verify, watch
from .snapshot import difference, snapshot

__all__ = ["RULES", "Result", "compare", "difference", "own_key", "passing_key", "snapshot", "verify", "watch"]
