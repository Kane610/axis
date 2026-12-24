"""Test hiding login details in request and reply bodies."""

import pytest

from app.application.redaction import redact_body

UPLOAD = (
    "--b0undary\r\n"
    'Content-Disposition: form-data; name="{name}"{file}\r\n'
    "\r\n"
    "s3cret\r\n"
    "--b0undary--\r\n"
)


@pytest.mark.parametrize(
    ("body", "shown"),
    [
        # Whole JSON, also inside a string of its own.
        ('{"Password": "s3cret", "x": [1]}', '{"Password":"[redacted]","x":[1]}'),
        (
            '{"reply": "{\\"token\\": \\"s3cret\\"}"}',
            '{"reply":"{\\"token\\":\\"[redacted]\\"}"}',
        ),
        (
            '{"url": "http://a/b?pwd=s3cret&c=1"}',
            '{"url":"http://a/b?pwd=[redacted]&c=1"}',
        ),
        # JSON that is cut after, inside and before the end of a secret, or doubled.
        ('{"pwd": "s3cret", "x": [1, 2', '{"pwd": "[redacted]", "x": [1, 2'),
        ('{"x": 1, "pwd": "s3cr', '{"x": 1, "pwd": "[redacted]"'),
        (
            '{"credentials": {"id": 1, "key": "s3cret"}, "x": [1',
            '{"credentials": "[redacted]", "x": [1',
        ),
        (
            '{"pwd": "s3cret"}{"pwd": "s3cret"}',
            '{"pwd": "[redacted]"}{"pwd": "[redacted]"}',
        ),
        # The same, where the JSON is a string in other JSON.
        (
            '{"id": 1, "reply": "{\\"pwd\\": \\"s3cret\\", \\"x\\": 1',
            '{"id": 1, "reply": "{\\"pwd\\": "[redacted]"',
        ),
        # An ID that tells which credential it is does not log anybody in.
        (
            '{"CredentialId": "card-17", "Credential": "s3cret"}',
            '{"CredentialId":"card-17","Credential":"[redacted]"}',
        ),
        (
            '{"SourceToken": "reader", "AuthenticationId": "200", "Token": "s3cret"}',
            '{"SourceToken":"reader","AuthenticationId":"200","Token":"[redacted]"}',
        ),
        # Names keep their own alphabet.
        ('{"name": "K\\u00f6k", "id": "Kök"}', '{"name":"Kök","id":"Kök"}'),
        # XML elements and attributes, whole and cut.
        (
            '<a:User pwd="s3cret"><a:Token>s3cret</a:Token><Id>x</Id></a:User>',
            '<a:User pwd="[redacted]"><a:Token>[redacted]</a:Token><Id>x</Id></a:User>',
        ),
        (
            "<Credential><Value>s3cret</Value></Credential><Role>x</Role>",
            "<Credential>[redacted]</Credential><Role>x</Role>",
        ),
        ("<User><Password>s3cr", "<User><Password>[redacted]"),
        ('<User name="a" Password="s3cr', '<User name="a" Password="[redacted]'),
        ("<Token/><Role>x</Role>", "<Token/><Role>x</Role>"),
        # Fields and lines, with a quote that never closes before the secret.
        ("pwd=s3cret&user=a", "pwd=[redacted]&user=a"),
        ("Password = s3cret\nName = a", "Password = [redacted]\nName = a"),
        ("note='it's pwd='s3cret' x=1", "note='it's pwd='[redacted]' x=1"),
        # Fields after any character, and with encoded characters in the name.
        ("http://a/b#token=s3cret", "http://a/b#token=[redacted]"),
        ("user%5Bpassword%5D=s3cret&x=1", "user%5Bpassword%5D=[redacted]&x=1"),
        # A token that the text ends inside.
        ("Authorization: Basic cm9vdDpzM2NyZ", "Authorization: Basic [redacted]"),
        # An uploaded file, a secret form field, and an ordinary one.
        (
            UPLOAD.format(name="fileData", file='; filename="key.xml"'),
            UPLOAD.format(name="fileData", file='; filename="key.xml"').replace(
                "s3cret", "[file]"
            ),
        ),
        (
            UPLOAD.format(name="pwd", file=""),
            UPLOAD.format(name="pwd", file="").replace("s3cret", "[redacted]"),
        ),
        (
            UPLOAD.format(name="action", file="").replace("s3cret", "upload"),
            UPLOAD.format(name="action", file="").replace("s3cret", "upload"),
        ),
        # Text without secrets stays as it is, however deep it is nested.
        ("1.10", "1.10"),
        ("Basic settings for a device", "Basic settings for a device"),
        ("Basic one-off settings", "Basic one-off settings"),
        ("[" * 1000 + "]" * 1000, "[" * 1000 + "]" * 1000),
    ],
)
def test_hides_secrets_in_any_shape(body: str, shown: str) -> None:
    """Hide what looks secret, also when the body is cut short or broken."""
    assert redact_body(body) == shown
