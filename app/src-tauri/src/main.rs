#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

/// Récupère la liste des employés depuis le site (protégé par jeton).
#[tauri::command]
async fn fetch_employees(site: String, token: String) -> Result<serde_json::Value, String> {
    let url = format!("{}/api/employees", site.trim_end_matches('/'));
    let resp = reqwest::Client::new()
        .get(url)
        .bearer_auth(token)
        .send()
        .await
        .map_err(|e| e.to_string())?;
    if !resp.status().is_success() {
        return Err(format!("Erreur {} : vérifie l'adresse et le jeton", resp.status()));
    }
    resp.json().await.map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![fetch_employees])
        .run(tauri::generate_context!())
        .expect("Erreur au lancement de l'application");
}
