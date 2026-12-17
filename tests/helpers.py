"""Functions shared by the device library and application tests."""


def configuration_catalog(rest_api="/config/rest/basic-device-info/v2"):
    """Build a discovery catalog with one API."""
    return {
        "basic-device-info": {
            "v2": {
                "rest_api": rest_api,
                "state": "released",
                "version": "2.0.0",
            }
        }
    }
