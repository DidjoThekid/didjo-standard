# Didjo Standard

Standard téléphonique : menu vocal « Tapez 1 pour [employé] », transfert, messagerie.
`site/` = Vercel (webhooks du fournisseur VoIP). `app/` = logiciel Rust (Tauri) Windows + Mac.

## 1. Site (Vercel)
1. Mets ce dossier sur GitHub, puis sur Vercel : Import Project, **Root Directory = `site`**.
2. Variables d'environnement Vercel :
   - `EMPLOYEES` = `[{"name":"Djordan","number":"+33742859644"}]` (format E.164)
   - `GREETING` = `Bienvenue chez DidjoTheSHOP.`
   - `APP_TOKEN` = un long mot de passe aléatoire
3. Chez Twilio : achète un numéro, puis Voice > « A call comes in » = Webhook POST
   `https://TON-SITE.vercel.app/api/voice/incoming`
4. Active le renvoi d'appel de ton forfait vers ce numéro pour garder ton numéro actuel.

## 2. App (Rust / Tauri)
Essai local : installe Rust (rustup.rs), puis
```
cargo install tauri-cli --version "^2" --locked
cd app/src-tauri
cargo tauri icon chemin/vers/logo.png   # une seule fois, image carrée 1024x1024
cargo tauri dev
```
Builds Windows + Mac : mets un `icon.png` dans `app/src-tauri/`, pousse sur GitHub,
puis Actions > build-app > Run workflow. Les installateurs sortent en artefacts.
