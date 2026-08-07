from dataclasses import dataclass
from typing import Final

PURE_BLACK: Final[str] = "#000000"


@dataclass(frozen=True)
class Surface:
    name: str
    background: str = PURE_BLACK

    def is_oled_black(self) -> bool:
        """Return whether this static surface is pure black."""
        return self.background.lower() == PURE_BLACK


surfaces = [Surface("editor"), Surface("sidebar"), Surface("terminal")]
assert all(surface.is_oled_black() for surface in surfaces)
