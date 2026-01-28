using System.Collections;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;
using UnityEngine.UIElements;

public class EncryptionClient : MonoBehaviour
{
    private TextField _textInput;
    private TextField _encryptedOutput;
    private TextField _passwordInput;
    private TextField _hashOutput;
    private Label _decryptedLabel;
    private Label _verifyLabel;

    private const string BASE_URL = "http://localhost:3000";

    private void OnEnable()
    {
        // Try to find UIDocument on this object, or fallback to searching the scene
        var doc = GetComponent<UIDocument>();
        if (doc == null)
        {
            doc = FindObjectOfType<UIDocument>();
        }

        if (doc == null)
        {
            Debug.LogError("EncryptionClient: Could not find a UIDocument! Make sure you have a UI Document in your scene.");
            return;
        }

        var root = doc.rootVisualElement;
        if (root == null) return;

        // Query Elements
        _textInput = root.Q<TextField>("TextInput");
        _encryptedOutput = root.Q<TextField>("EncryptedOutput");
        _passwordInput = root.Q<TextField>("PasswordInput");
        _hashOutput = root.Q<TextField>("HashOutput");
        _decryptedLabel = root.Q<Label>("DecryptedLabel");
        _verifyLabel = root.Q<Label>("VerifyLabel");

        // Bind Buttons (with null checks)
        var encryptBtn = root.Q<Button>("EncryptBtn");
        if (encryptBtn != null) encryptBtn.clicked += () => StartCoroutine(PostRequest("/encrypt", new Data { text = _textInput.value }, OnEncryptSuccess));

        var decryptBtn = root.Q<Button>("DecryptBtn");
        if (decryptBtn != null) decryptBtn.clicked += () => StartCoroutine(PostRequest("/decrypt", new Data { encrypted = _encryptedOutput.value }, OnDecryptSuccess));

        var hashBtn = root.Q<Button>("HashBtn");
        if (hashBtn != null) hashBtn.clicked += () => StartCoroutine(PostRequest("/hash", new Data { password = _passwordInput.value }, OnHashSuccess));

        var verifyBtn = root.Q<Button>("VerifyBtn");
        if (verifyBtn != null) verifyBtn.clicked += () => StartCoroutine(PostRequest("/verify", new Data { password = _passwordInput.value }, OnVerifySuccess));
    }

    private IEnumerator PostRequest(string endpoint, Data payload, System.Action<Response> onSuccess)
    {
        string json = JsonUtility.ToJson(payload);
        var request = new UnityWebRequest(BASE_URL + endpoint, "POST");
        byte[] bodyRaw = Encoding.UTF8.GetBytes(json);
        request.uploadHandler = new UploadHandlerRaw(bodyRaw);
        request.downloadHandler = new DownloadHandlerBuffer();
        request.SetRequestHeader("Content-Type", "application/json");

        yield return request.SendWebRequest();

        if (request.result != UnityWebRequest.Result.Success)
        {
            Debug.LogError($"Error: {request.error}");
        }
        else
        {
            var response = JsonUtility.FromJson<Response>(request.downloadHandler.text);
            onSuccess?.Invoke(response);
        }
    }

    // Callbacks
    private void OnEncryptSuccess(Response res)
    {
        _encryptedOutput.value = res.encrypted;
    }

    private void OnDecryptSuccess(Response res)
    {
        _decryptedLabel.text = "Decrypted: " + res.text;
    }

    private void OnHashSuccess(Response res)
    {
        _hashOutput.value = res.hash;
        Debug.Log("Hash generated and stored on server.");
    }

    private void OnVerifySuccess(Response res)
    {
        if (res.ok)
        {
            _verifyLabel.text = "Password Verified: CORRECT";
            _verifyLabel.style.color = new StyleColor(Color.green);
        }
        else
        {
            _verifyLabel.text = "Password Verified: INCORRECT";
            _verifyLabel.style.color = new StyleColor(Color.red);
        }
    }

    // Data Structures
    [System.Serializable]
    private class Data
    {
        public string text;
        public string encrypted;
        public string password;
        public string hash;
    }

    [System.Serializable]
    private class Response
    {
        public string encrypted;
        public string text;
        public string hash;
        public bool ok;
        public string error;
    }
}
