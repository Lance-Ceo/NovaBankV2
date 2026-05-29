<?php

declare(strict_types=1);

define('ENCRYPTION_KEY', hex2bin(getenv('ENCRYPTION_KEY_HEX') ?: '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff'));
