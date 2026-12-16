#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

/// Interroge le site : sans `status` on lit l'état, avec `status` on change son statut.
#[tauri::command]
async fn api(site: String, token: String, status: Option<String>) -> Result<serde_json::Value, String> {
    let url = format!("{}/api/app", site.trim_end_matches('/'));
    let client = reqwest::Client::new();
    let req = match status {
        Some(s) => client.post(url).json(&serde_json::json!({ "status": s })),
        None => client.get(url),
    };
    let resp = req.bearer_auth(token).send().await.map_err(|e| e.to_string())?;
    if !resp.status().is_success() {
        return Err(format!("Erreur {} : vérifie l'adresse et le jeton", resp.status()));
    }
    resp.json().await.map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![api])
        .run(tauri::generate_context!())
        .expect("Erreur au lancement de l'application");
}
