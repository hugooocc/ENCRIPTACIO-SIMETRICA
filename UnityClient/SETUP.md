# Setup Instructions for Unity Client

1.  **Open Project**: Launch Unity Hub and open the folder `UnityClient`.
2.  **Create Scene**:
    *   In the Project window, go to `Assets`.
    *   Right-click > Create > Scene. Name it `MainScene`.
    *   Open `MainScene`.
3.  **Setup UI**:
    *   Right-click in the Hierarchy > **UI Toolkit** > **UI Document**.
    *   Select the `UIDocument` GameObject.
    *   In the Inspector, locate the **Source Asset** field.
    *   Drag `Assets/UI/MainView.uxml` into this field.
4.  **Setup Script**:
    *   Right-click in the Hierarchy > **Create Empty**. Name it `Client`.
    *   Drag `Assets/Scripts/EncryptionClient.cs` onto the `Client` GameObject.
5.  **Run**:
    *   Press the **Play** button at the top of the editor.
    *   Enter text/password and use the buttons to test the API.

> Note: The Node.js server must be running on port 3000 (which it should be).
