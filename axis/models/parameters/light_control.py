"""Light control parameters from param.cgi, used by firmware without the Light Control API."""

from dataclasses import dataclass
from typing import Any, NotRequired, Self, TypedDict

from .param_cgi import ParamItem


class LightControlParamT(TypedDict):
    """One light in the LightControl group."""

    Name: NotRequired[str]
    SourceType: NotRequired[str]
    DriverType: NotRequired[str]


@dataclass(frozen=True)
class LightControlParam(ParamItem):
    """A light controllable through io/lightcontrol.cgi."""

    name: str
    """User-facing light name."""

    source_type: str
    """Light source, for example "whiteled" or "irled"."""

    driver_type: str
    """How the light is driven, for example "pwm"."""

    @classmethod
    def decode(cls, data: tuple[str, LightControlParamT]) -> Self:
        """Decode one light entry keyed by its numeric ID."""
        id, raw = data
        return cls(
            id=id,
            name=raw.get("Name", ""),
            source_type=raw.get("SourceType", ""),
            driver_type=raw.get("DriverType", ""),
        )

    @classmethod
    def decode_to_dict(cls, data: list[Any]) -> dict[str, Self]:
        """Create lights from the LightControl group, mapping "L0" to "0"."""
        return {
            v.id: v
            for v in cls.decode_to_list(
                [(k[1:], v) for k, v in data[0].items() if k.startswith("L")]
            )
        }
