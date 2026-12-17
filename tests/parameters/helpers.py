"""Serve device parameters to the parameter handler under test."""


async def setup_param_route(aiohttp_mock_server, handler, response: str) -> None:
    """Answer the handler's parameter request with text in the device's encoding."""
    await aiohttp_mock_server(
        "/axis-cgi/param.cgi",
        response=response.encode("iso-8859-1"),
        headers={"Content-Type": "text/plain; charset=iso-8859-1"},
        device=handler,
        capture_requests=False,
    )
