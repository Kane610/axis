"""Test account listing and mutations through the Axis pwdgrp.cgi endpoint."""

from typing import TYPE_CHECKING
import urllib

import pytest

from axis.models.pwdgrp_cgi import (
    CreateUserRequest,
    GetUsersRequest,
    ModifyUserRequest,
    SecondaryGroup,
    User,
)

from tests.conftest import MockApiResponseSpec, bind_mock_api_request

if TYPE_CHECKING:
    from axis.interfaces.pwdgrp_cgi import Users


@pytest.fixture
def users(axis_device) -> Users:
    """Return the account handler attached to the mocked device."""
    return axis_device.vapix.users


@pytest.fixture
def mock_pwdgrp_request(mock_api_request):
    """Register pwdgrp route mocks via ApiRequest classes."""
    bound_request = bind_mock_api_request(mock_api_request, GetUsersRequest)

    def _register(
        *,
        text: str | None = None,
        content: bytes | None = None,
        status_code: int = 200,
        headers: dict[str, str] | None = None,
    ):
        return bound_request(
            response=MockApiResponseSpec(
                text=text,
                content=content,
                status_code=status_code,
                headers=headers,
            ),
        )

    return _register


def test_user_class_privileges() -> None:
    """Decode an account with no recognized privilege as UNKNOWN."""
    bad_user = User.decode(
        {"user": "u", "admin": False, "operator": False, "viewer": False, "ptz": False}
    )

    assert bad_user
    assert bad_user.name == "u"
    assert not bad_user.viewer
    assert not bad_user.operator
    assert not bad_user.admin
    assert not bad_user.ptz
    assert bad_user.privileges == SecondaryGroup.UNKNOWN


async def test_users(mock_pwdgrp_request, users):
    """Parse users with viewer, operator, administrator, and PTZ combinations."""
    mock_pwdgrp_request(text=GET_USERS_RESPONSE)
    await users.update()

    assert users.initialized

    assert users["userv"]
    assert users["userv"].name == "userv"
    assert users["userv"].viewer
    assert not users["userv"].operator
    assert not users["userv"].admin
    assert not users["userv"].ptz
    assert users["userv"].privileges == SecondaryGroup.VIEWER

    assert users["uservp"]
    assert users["uservp"].name == "uservp"
    assert users["uservp"].viewer
    assert not users["uservp"].operator
    assert not users["uservp"].admin
    assert users["uservp"].ptz
    assert users["uservp"].privileges == SecondaryGroup.VIEWER_PTZ

    assert users["usero"]
    assert users["usero"].name == "usero"
    assert users["usero"].viewer
    assert users["usero"].operator
    assert not users["usero"].admin
    assert not users["usero"].ptz
    assert users["usero"].privileges == SecondaryGroup.OPERATOR

    assert users["userop"]
    assert users["userop"].name == "userop"
    assert users["userop"].viewer
    assert users["userop"].operator
    assert not users["userop"].admin
    assert users["userop"].ptz
    assert users["userop"].privileges == SecondaryGroup.OPERATOR_PTZ

    assert users["usera"]
    assert users["usera"].name == "usera"
    assert users["usera"].viewer
    assert users["usera"].operator
    assert users["usera"].admin
    assert users["usera"].ptz
    assert users["usera"].privileges == SecondaryGroup.ADMIN_PTZ


async def test_users_new_response(mock_pwdgrp_request, users):
    """Parse a CRLF-delimited account response with comma-separated group members."""
    response = b'admin="root,axisconnect"\r\noperator="root,axisconnect"\r\nviewer="root,axisconnect"\r\nptz="root,axisconnect"\r\ndigusers="root,axisconnect"\r\n'
    mock_pwdgrp_request(content=response)
    await users.update()

    assert users["root"]
    assert users["root"].name == "root"
    assert users["root"].viewer
    assert users["root"].operator
    assert users["root"].admin
    assert users["root"].ptz


async def test_account_changes_return_the_answer(mock_pwdgrp_request, users):
    """Let callers see a refusal that arrives as a normal reply."""
    answer = "Error:  invalid password."
    mock_pwdgrp_request(text=answer)
    sgrp = SecondaryGroup.VIEWER
    assert await users.create("joe", pwd="abcd", sgrp=sgrp) == answer
    assert await users.modify("joe", pwd="abcd") == answer
    assert await users.delete("joe") == answer


async def test_create(mock_pwdgrp_request, users):
    """Encode account creation fields, including an optional comment."""
    route = mock_pwdgrp_request(text="")

    await users.create("joe", pwd="abcd", sgrp=SecondaryGroup.ADMIN)

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/pwdgrp.cgi"
    assert (
        route.calls.last.request.content
        == urllib.parse.urlencode(
            {
                "action": "add",
                "user": "joe",
                "pwd": "abcd",
                "grp": "users",
                "sgrp": "viewer:operator:admin",
            }
        ).encode()
    )

    await users.create("joe", pwd="abcd", sgrp=SecondaryGroup.ADMIN, comment="comment")

    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/pwdgrp.cgi"
    assert (
        route.calls.last.request.content
        == urllib.parse.urlencode(
            {
                "action": "add",
                "user": "joe",
                "pwd": "abcd",
                "grp": "users",
                "sgrp": "viewer:operator:admin",
                "comment": "comment",
            }
        ).encode()
    )


async def test_modify(mock_pwdgrp_request, users):
    """Encode password, privilege, and comment changes as separate or combined updates."""
    route = mock_pwdgrp_request(text="")

    await users.modify("joe", pwd="abcd")

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/pwdgrp.cgi"
    assert (
        route.calls.last.request.content
        == urllib.parse.urlencode(
            {"action": "update", "user": "joe", "pwd": "abcd"}
        ).encode()
    )

    await users.modify("joe", sgrp=SecondaryGroup.ADMIN)

    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/pwdgrp.cgi"
    assert (
        route.calls.last.request.content
        == urllib.parse.urlencode(
            {"action": "update", "user": "joe", "sgrp": "viewer:operator:admin"}
        ).encode()
    )

    await users.modify("joe", comment="comment")

    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/pwdgrp.cgi"
    assert (
        route.calls.last.request.content
        == urllib.parse.urlencode(
            {"action": "update", "user": "joe", "comment": "comment"}
        ).encode()
    )

    await users.modify("joe", pwd="abcd", sgrp=SecondaryGroup.ADMIN, comment="comment")

    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/pwdgrp.cgi"
    assert (
        route.calls.last.request.content
        == urllib.parse.urlencode(
            {
                "action": "update",
                "user": "joe",
                "pwd": "abcd",
                "sgrp": "viewer:operator:admin",
                "comment": "comment",
            }
        ).encode()
    )


async def test_delete(mock_pwdgrp_request, users):
    """Send a remove request for the selected account."""
    route = mock_pwdgrp_request(text="")

    await users.delete("joe")

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/pwdgrp.cgi"
    assert (
        route.calls.last.request.content
        == urllib.parse.urlencode({"action": "remove", "user": "joe"}).encode()
    )


async def test_equals_in_value(mock_pwdgrp_request, users):
    """Verify that values containing `=` are parsed correctly."""
    mock_pwdgrp_request(text=GET_USERS_RESPONSE + 'equals-in-value="xyz=="')
    await users.update()
    assert users["usera"].admin
    assert "xyz==" not in users


async def test_no_equals_in_value(mock_pwdgrp_request, users):
    """Handle a response with no account fields without raising."""
    mock_pwdgrp_request(text="")
    await users.update()
    assert len(users) == 0


GET_USERS_RESPONSE = """admin="usera,wwwa,wwwaop,wwwaovp,wwwao,wwwap,wwwaov,root"
anonymous=""
api-discovery=""
audio="streamer,sdk,audiocontrol"
basic-device-info=""
gpio="environment,actionengined,led,mediaclipcgi,iod,scheduled,ptzadm,"
operator="usera,usero,userop,sdk,wwwo,wwwaovp,wwwaop,wwwao,wwwop,wwwaov,root"
ptz="usera,userop,uservp,wwwop,wwwaop,wwwaovp,wwwap,wwwp,wwwovp,root,wwwvp,wwwavp"
root="root"
users="userv,usero,userop,usera"
viewer="usera,usero,userop,uservp,sdk,wwwaovp,wwwaov,wwwov,wwwovp,wwwav,root,userv,wwwv"
digusers="root,operator,viewer"
"""


def test_account_request_repr_hides_password() -> None:
    """Leave new and changed account passwords out of request text."""
    create = CreateUserRequest(user="joe", pwd="hunter2", sgrp=SecondaryGroup.ADMIN)
    modify = ModifyUserRequest(user="joe", pwd="hunter2")

    assert "hunter2" not in repr(create)
    assert "hunter2" not in repr(modify)
    assert "user='joe'" in repr(modify)
