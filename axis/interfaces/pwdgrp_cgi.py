"""Axis Vapix user management.

https://www.axis.com/vapix-library/#/subjects/t10037719/section/t10036044

user: The user account name (1-14 characters), a non-existing user
    account name. Valid characters are a-z, A-Z and 0-9.
pwd: The unencrypted password (1-64 characters) for the account.
    ASCII characters from character code 32 to 126 are valid.
grp: An existing primary group name of the account.
    The recommended value for this argument is users.
sgrp: Colon separated existing secondary group names of the account.
    This argument sets the user access rights for the user account.
comment: The comment field of the account.
"""

from ..models.api_discovery import ApiId
from ..models.pwdgrp_cgi import (
    CreateUserRequest,
    DeleteUserRequest,
    GetUsersRequest,
    ModifyUserRequest,
    SecondaryGroup,
    User,
)
from .api_handler import ApiHandler


class Users(ApiHandler[User]):
    """Represents all users of a device."""

    api_id = ApiId.USER_MANAGEMENT

    @property
    def listed_in_parameters(self) -> bool:
        """Is pwdgrp.cgi supported."""
        return self.vapix.params.property_handler.supported and (
            self.vapix.params.property_handler["0"].api_http_version >= 3
        )

    async def _api_request(self) -> dict[str, User]:
        """Read device accounts for this handler's cached user data."""
        return await self.list()

    async def list(self) -> dict[str, User]:
        """List current users."""
        response = await self.vapix.api_request(GetUsersRequest())
        return response.data

    async def create(
        self,
        user: str,
        *,
        pwd: str,
        sgrp: SecondaryGroup,
        comment: str | None = None,
    ) -> str:
        """Create new user and return the device's answer.

        A device can refuse with a normal reply, such as "Error: invalid password."
        """
        response = await self.vapix.api_request(
            CreateUserRequest(user, pwd, sgrp, comment)
        )
        return response.data.decode(errors="replace")

    async def modify(
        self,
        user: str,
        *,
        pwd: str | None = None,
        sgrp: SecondaryGroup | None = None,
        comment: str | None = None,
    ) -> str:
        """Update user and return the device's answer, which can be an error text."""
        response = await self.vapix.api_request(
            ModifyUserRequest(user, pwd, sgrp, comment)
        )
        return response.data.decode(errors="replace")

    async def delete(self, user: str) -> str:
        """Remove user and return the device's answer, which can be an error text."""
        response = await self.vapix.api_request(DeleteUserRequest(user))
        return response.data.decode(errors="replace")
