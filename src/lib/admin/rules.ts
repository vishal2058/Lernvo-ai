// The security rules of the Firestore database, shown in the admin panel to copy. Keep it the same as firestore.rules.
export const RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // The words and pictures of the website: everyone can read them, only the admin can change them.
    match /website/{part} {
      allow read: if true;
      allow write: if request.auth != null
        && request.auth.token.email_verified == true
        && hashing.sha256(request.auth.token.email.lower()).toHexString().lower() == '301fc5315a7f3e61490655bb57ad60280a0108b38c3aaa2e79f94652ace66780';
    }
    // Everything else is closed.
  }
}
`;
