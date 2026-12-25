"""Replies of the Intercom service, with every field that Axis documents.

The names, types and structure follow the documentation, and the values are made
up. Only ``REAL_CONFIGURATION`` is what an intercom answered.
"""

from typing import Any

CARD_READER_CONFIGURATION: dict[str, Any] = {
    "Protocol": "Wiegand",
    "CardTypes": ["MIFARE_Classic", "EM4X02"],
    "WiegandConfiguration": {
        "nbrOfLEDPins": 2,
        "beeper": True,
        "beeperPin": "I1",
        "LED1Pin": "I2",
        "LED2Pin": "I3",
        "pulseWidth": 40,
        "pulseInterval": 2000,
        "frameInterval": 25000,
        "LEDColorDefault": "off",
        "LEDColor0": "red",
        "LEDColor1": "green",
        "LEDColor00": "off",
        "LEDColor01": "red",
        "LEDColor10": "green",
        "LEDColor11": "#ffbf00",
        "keypressFormat": "FourBit",
        "keypressFacilityCode": 0,
    },
    "OSDPConfiguration": {"OSDPAddress": 1},
    "PinConfiguration": {"pinLength": 4, "pinTimeout": 10},
    "IPAccessConfiguration": {
        "Scheme": "https",
        "Address": "controller.local",
        "Username": "intercom",
        "Password": "s3cret",
        "VerifyCertificate": True,
        "IPProtocol": "RemoteActivity",
        "RequestAccessConfiguration": {
            "Name": "Main door",
            "Id": "option-1",
            "Address": "controller.local",
            "AccessControllerToken": "controller-token",
            "SourceToken": "reader-token",
            "TargetToken": "door-token",
            "AccessPointToken": "point-token",
        },
    },
    "CompatibilityConfiguration": {
        "CompatibilityConfigs": [{"Name": "ByteReversal", "Value": "true"}]
    },
    "CardDataConfigs": [
        {
            "name": "employee",
            "cardType": "MIFARE_DESFire",
            "dataSource": "Data",
            "enabled": True,
            "required": False,
            "useAsUid": False,
            "offsetByte": 0,
            "lengthInBytes": 4,
            "offsetBits": 0,
            "lengthInBits": 0,
            "attributes": [{"Name": "future", "Value": "use"}],
            "DESFireEncryption": {
                "AID": "010203",
                "keyFormat": "Plaintext",
                "key": "00112233445566778899AABBCCDDEEFF",
                "keyType": "EV1_AES",
                "commMode": "Auto",
                "keyNbr": 1,
                "fileNbr": 2,
            },
            "MifareClassicEncryption": {
                "keyAFormat": "Plaintext",
                "keyA": "FFFFFFFFFFFF",
                "keyBFormat": "Protected",
                "keyB": "EEEEEEEEEEEE",
                "startSector": 1,
                "startBlock": 0,
                "skipLastBlockInSector": True,
            },
            "MifareULEncryption": {
                "keyFormat": "Plaintext",
                "key": "FFEEDDCCBBAA99887766554433221100",
            },
        }
    ],
    "RegisteredReaderConfiguration": {"ReaderIds": ["Internal"], "Policy": "Auto"},
    "OutputFormat": {
        "cardFormat": "Custom",
        "cardFacilityCodeOverrideMode": "Auto",
        "cardFacilityCode": 0,
        "Custom": {
            "facilityCodeSize": 8,
            "cardNumberSize": 16,
            "startParity": "Even",
            "startParityBits": 12,
            "stopParity": "Odd",
            "stopParityBits": 12,
        },
    },
    "SensitiveRFIDEventEnabled": False,
    "SensitivePINEventEnabled": True,
}

CONFIGURATION: dict[str, Any] = {
    "Version": "1.0",
    "CallTriggersEnabled": True,
    "CallByNumbersEnabled": False,
    "DefaultContactSorting": "SortByFirstName",
    "DefaultNameFormat": "FirstNameFirst",
    "FeedbackEnabled": True,
    "FeedbackGain": -1,
    "OutgoingRingtoneEnabled": True,
    "OutgoingRingtoneGain": 0,
    "OutgoingRingtone": "/etc/audioclips/calling.mp3",
    "IncomingRingtoneEnabled": False,
    "IncomingRingtoneGain": -20,
    "IncomingRingtone": "/etc/audioclips/ringing.mp3",
    "BeeperEnabled": True,
    "BeeperGain": -3,
    "PresenceTimeout": 12,
    "CardReaderConfiguration": CARD_READER_CONFIGURATION,
    "CallButtonConfigurations": [
        {
            "callButtonKeyTrigger": "C",
            "suppressionTimeout": 2,
            "suppressionMode": "Timeout",
        }
    ],
    "CallButtonIdleBehavior": "Automatic",
}

REAL_CONFIGURATION: dict[str, Any] = {
    "Version": "1.2",
    "CallTriggersEnabled": True,
    "CallByNumbersEnabled": True,
    "DefaultContactSorting": "SortByFirstName",
    "DefaultNameFormat": "FirstNameFirst",
    "FeedbackEnabled": True,
    "FeedbackGain": -1,
    "OutgoingRingtoneEnabled": True,
    "OutgoingRingtoneGain": -1,
    "IncomingRingtoneEnabled": True,
    "IncomingRingtoneGain": -1,
    "BeeperEnabled": True,
    "BeeperGain": -1,
    "PresenceTimeout": 12,
    "CardReaderConfiguration": {
        "Protocol": "None",
        "OSDPConfiguration": {"OSDPAddress": 0},
        "PinConfiguration": {
            "pinLength": 4,
            "pinTimeout": 10,
            "automaticPinMode": "Always",
        },
        "IPAccessConfiguration": {
            "Scheme": "https",
            "Address": "",
            "Username": "",
            "Password": "",
            "VerifyCertificate": True,
            "IPProtocol": "None",
            "RequestAccessConfiguration": {
                "Name": "",
                "Id": "",
                "Address": "",
                "AccessControllerToken": "",
                "SourceToken": "",
                "TargetToken": "",
                "AccessPointToken": "",
            },
        },
        "CompatibilityConfiguration": {
            "CompatibilityConfigs": [{"Name": "ByteReversal", "Value": "false"}]
        },
        "RegisteredReaderConfiguration": {"ReaderIds": ["Internal"], "Policy": "Auto"},
        "OutputFormat": {
            "cardFormat": "Raw",
            "cardFacilityCodeOverrideMode": "Auto",
            "cardFacilityCode": 0,
            "Custom": {
                "facilityCodeSize": 0,
                "cardNumberSize": 0,
                "startParity": "None",
                "startParityBits": 0,
                "stopParity": "None",
                "stopParityBits": 0,
            },
        },
        "EntryListConfiguration": {"enabled": True, "hasAccessController": False},
    },
    "CallButtonConfigurations": [
        {
            "name": "CallButton",
            "callButtonKeyTrigger": "C",
            "niceName": "CallButton",
            "suppressionTimeout": 1,
            "suppressionMode": "None",
            "callButtonIdleBehavior": "On",
        }
    ],
    "ExternalOSDPConfiguration": {
        "OSDPAddress": 0,
        "enabled": False,
        "baudRate": 9600,
    },
    "CallButtonIdleBehavior": "On",
}

CARD_TYPES: list[dict[str, Any]] = [
    {
        "Name": "MIFARE_Classic",
        "DisplayName": "MIFARE Classic",
        "Category": "HighFrequency",
        "DataSources": ["CSN", "Data"],
    },
    {
        "Name": "EM4X02",
        "DisplayName": "EM4x02",
        "Category": "LowFrequency",
        "DataSources": ["CSN"],
    },
]

CAPABILITIES: dict[str, Any] = {
    "Version": "1.1",
    "Call": True,
    "DTMFEvent": True,
    "CallButton": True,
    "CallKeypad": False,
    "PinKeypad": True,
    "Reader": True,
    "uiLeds": [{"ledId": "stripe", "ledType": "rgbpwm"}],
    "AccesscontrolIntegrationProtocols": ["None", "IPAccess", "OSDP", "Wiegand"],
    "SupportedCards": CARD_TYPES,
    "SupportedIOPins": ["I1", "I2", "I3"],
    "SupportedColorNames": ["off", "red", "green", "amber"],
    "IntegerValidators": [{"Name": "pinLength", "Min": 0, "Max": 32}],
    "CompatibilityConfigs": [
        {"Name": "ByteReversal", "Value": "false", "Type": "bool"}
    ],
    "SupportedKeypressOutputFormatWiegand": ["FourBit", "Wiegand26"],
    "SupportedCardOutputFormat": ["Raw", "Wiegand26", "Custom"],
    "SupportedFacilityCodeOverrideMode": ["Auto", "Optional", "Override"],
    "SupportedParityType": ["None", "Even", "Odd"],
    "SupportedCallButtonIdleBehavior": ["Automatic", "Off", "On"],
    "SupportedDefaultContactSorting": ["SortByFirstName", "SortByLastName"],
    "SupportedDefaultNameFormat": ["FirstNameFirst", "LastNameFirst"],
}

SERVER_REPORT: dict[str, Any] = {
    "Configuration": {"Version": "1.0", "PresenceTimeout": 12},
    "DiscardedFields": ["Password"],
    "CallButtonInformation": {"VMSCallEnabled": True, "NumberOfRecipients": 1},
    "ContactsInformation": {"NumberOfContacts": 3, "NumberOfOrganizations": 1},
}

TAG: dict[str, Any] = {
    "TagUid": "CA4DDA7A",
    "BitCount": 32,
    "TagType": "MIFARE_Classic",
    "ReaderId": "Internal",
    "Age": 1,
    "FacilityCode": "",
    "CardNumber": "4711",
    "Format": "Raw",
    "Masked": True,
}

READERS: list[dict[str, Any]] = [
    {"readerId": "Internal", "isMasked": True},
    {"readerId": "door-app", "isMasked": False},
]

CARD_DATA: dict[str, Any] = {
    "name": "employee",
    "bitCount": 32,
    "byteCount": 4,
    "data": "0000126F",
}

PROBE: dict[str, Any] = {
    "Status": "OK",
    "StatusText": "Everything works",
    "IPAccessOptions": [
        {"Name": "Main door", "Id": "option-1", "IPProtocol": "RemoteActivity"}
    ],
    "SuggestedId": "option-1",
    "CurrentName": "Main door",
}

KEY_SEQUENCE: dict[str, Any] = {
    "KeySequence": "1234#",
    "Source": "Internal",
    "timestamp": "2026-12-24T11:30:08.885643Z",
}

FEEDBACK: dict[str, Any] = {
    "highlevelFeedbacks": ["AccessGranted"],
    "ledFeedbacks": [
        {
            "led": "stripe",
            "runStyle": "oneshot",
            "durationOnMillisec": 500,
            "durationOffMillisec": 250,
            "valueOn": "green",
            "valueOff": "off",
            "loops": 3,
            "handled": False,
        }
    ],
    "audioFeedback": {
        "durationOnMillisec": 100,
        "durationOffMillisec": 0,
        "loops": 1,
        "handled": False,
        "file": "/etc/audioclips/welcome.mp3",
    },
    "source": "library",
    "text": "Welcome",
    "attributes": [{"Name": "future", "Value": "use"}],
    "graphicFeedback": {"image": "/usr/images/ok.png", "durationMillisec": 3000},
}
