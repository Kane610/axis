"""Test API discovery requests, returned API records, and unknown enum values.

pytest --cov-report term-missing --cov=axis.api_discovery tests/test_api_discovery.py
"""

import json

from axis.models.api_discovery import (
    Api,
    ApiId,
    ApiStatus,
    GetSupportedVersionsRequest,
    ListApisRequest,
)

from tests.response_fixtures import API_DISCOVERY_RESPONSE


async def test_api_id_enum():
    """Unknown API identifiers normalize to the UNKNOWN member."""
    assert ApiId("unsupported") is ApiId.UNKNOWN


async def test_api_status_enum():
    """Unknown API statuses normalize to the UNKNOWN member."""
    assert ApiStatus("unsupported") is ApiStatus.UNKNOWN


async def test_get_api_list(mock_api_request, axis_device):
    """Fetch and decode the device API list, including an unknown returned status."""
    route = mock_api_request(ListApisRequest, API_DISCOVERY_RESPONSE)
    api_discovery = axis_device.vapix.api_discovery
    assert api_discovery.supported
    await api_discovery.update()

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/apidiscovery.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "method": "getApiList",
        "apiVersion": "1.0",
        "context": "Axis library",
    }

    assert api_discovery.initialized
    assert len(api_discovery.values()) == 15

    item = api_discovery[ApiId.API_DISCOVERY]
    assert item.api_id == ApiId.API_DISCOVERY
    assert item.id == "api-discovery"
    assert item.name == "API Discovery Service"
    assert item.status == ApiStatus.UNKNOWN
    assert item.version == "1.0"
    assert item.doc_link == "https://www.axis.com/partner_pages/vapix_library/#/"


def test_api_without_documentation_link():
    """Devices that omit the optional documentation link remain supported."""
    api = Api.decode({"id": "application", "name": "Application", "version": "1.0"})
    assert api.doc_link == ""


async def test_get_supported_versions(mock_api_request, axis_device):
    """Request and return the API versions supported by API discovery."""
    route = mock_api_request(
        GetSupportedVersionsRequest, GET_SUPPORTED_VERSIONS_RESPONSE
    )
    api_discovery = axis_device.vapix.api_discovery

    response = await api_discovery.get_supported_versions()

    assert route.called
    assert route.calls.last.request.method == "POST"
    assert route.calls.last.request.url.path == "/axis-cgi/apidiscovery.cgi"
    assert json.loads(route.calls.last.request.content) == {
        "context": "Axis library",
        "method": "getSupportedVersions",
    }

    assert response == ["1.0"]


GET_SUPPORTED_VERSIONS_RESPONSE = {
    "apiVersion": "1.0",
    "context": "Axis library",
    "method": "getSupportedVersions",
    "data": {"apiVersions": ["1.0"]},
}
