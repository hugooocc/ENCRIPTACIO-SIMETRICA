const http = require('http');

async function testShort() {
    console.log('--- Testing API ---');

    // 1. Encrypt
    const encryptData = JSON.stringify({ text: "Secret Message" });
    const encryptOpts = { hostname: 'localhost', port: 3000, path: '/encrypt', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': encryptData.length } };

    // Helper to request
    const post = (opts, data) => new Promise((resolve, reject) => {
        const req = http.request(opts, (res) => {
            let body = '';
            res.on('data', c => body += c);
            res.on('end', () => resolve(JSON.parse(body)));
        });
        req.on('error', reject);
        req.write(data);
        req.end();
    });

    try {
        const encryptedRes = await post(encryptOpts, encryptData);
        console.log('Encrypted:', encryptedRes);

        // 2. Decrypt
        const decryptData = JSON.stringify({ encrypted: encryptedRes.encrypted });
        const decryptOpts = { hostname: 'localhost', port: 3000, path: '/decrypt', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': decryptData.length } };
        const decryptedRes = await post(decryptOpts, decryptData);
        console.log('Decrypted:', decryptedRes);

        // 3. Hash
        const hashData = JSON.stringify({ password: "mypassword" });
        const hashOpts = { hostname: 'localhost', port: 3000, path: '/hash', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': hashData.length } };
        const hashRes = await post(hashOpts, hashData);
        console.log('Hash Generated:', hashRes);

        // 4. Verify
        const verifyData = JSON.stringify({ password: "mypassword" });
        const verifyOpts = { hostname: 'localhost', port: 3000, path: '/verify', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': verifyData.length } };
        const verifyRes = await post(verifyOpts, verifyData);
        console.log('Verification:', verifyRes);

    } catch (e) {
        console.error('Error:', e);
    }
}

// Wait for server to potentially start
setTimeout(testShort, 2000);
