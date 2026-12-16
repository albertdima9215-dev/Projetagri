
import { Link } from "react-router-dom";
import "../css/account-security.css";

function AccountSecurity() {
  return (
    <div className="account-security-page">
      <div className="account-security-container">

        <Link to="/settings" className="security-back">
          ← Retour aux paramètres
        </Link>

        <header className="security-header">
          <div className="security-icon">🛡️</div>
          <span>AGRICONNECT</span>
          <h1>Sécurité de votre compte</h1>
          <p>
            Protégez votre compte et vos informations personnelles
            contre les accès non autorisés.
          </p>
          <small>Guide de sécurité — Version 1.0</small>
        </header>

        <section className="security-notice">
          <strong>Votre sécurité est importante.</strong>
          <p>
            Chaque utilisateur est invité à adopter de bonnes pratiques
            pour protéger son compte AgriConnect.
          </p>
        </section>

        <section className="security-section">
          <h2>1. Protégez votre mot de passe</h2>
          <ul>
            <li>Choisissez un mot de passe difficile à deviner.</li>
            <li>Utilisez une combinaison de lettres majuscules,
              minuscules, chiffres et caractères spéciaux.</li>
            <li>Évitez votre nom, votre date de naissance ou votre numéro
              de téléphone.</li>
            <li>N'utilisez pas le même mot de passe sur plusieurs sites.</li>
            <li>Ne communiquez jamais votre mot de passe à une autre personne.</li>
          </ul>
        </section>

        <section className="security-section">
          <h2>2. Protégez vos informations de connexion</h2>
          <ul>
            <li>Ne partagez jamais vos identifiants de connexion.</li>
            <li>Évitez de vous connecter depuis un téléphone ou ordinateur
              public non sécurisé.</li>
            <li>Déconnectez-vous après avoir utilisé un appareil partagé.</li>
            <li>Ne cliquez pas sur des liens suspects reçus par SMS,
              WhatsApp ou courrier électronique.</li>
          </ul>
        </section>

        <section className="security-section">
          <h2>3. Reconnaissez les tentatives de fraude</h2>
          <p>
            Soyez vigilant si une personne :
          </p>
          <ul>
            <li>Vous demande votre mot de passe ou un code confidentiel.</li>
            <li>Prétend travailler pour AgriConnect et réclame vos identifiants.</li>
            <li>Vous envoie un lien suspect pour récupérer votre compte.</li>
            <li>Vous demande de l'argent en échange d'une prétendue activation
              ou sécurisation de votre compte.</li>
          </ul>
          <p>
            Ne transmettez jamais vos codes confidentiels à une personne
            qui vous contacte de manière inattendue.
          </p>
        </section>

        <section className="security-section">
          <h2>4. Surveillez l'activité de votre compte</h2>
          <p>
            Soyez attentif aux activités inhabituelles :
          </p>
          <ul>
            <li>Des commandes que vous n'avez pas effectuées.</li>
            <li>Des messages envoyés sans votre autorisation.</li>
            <li>Des modifications de vos informations personnelles.</li>
            <li>Des changements de vos annonces ou de vos coordonnées.</li>
          </ul>
          <p>
            Si vous constatez une activité suspecte, prenez rapidement
            les mesures nécessaires pour protéger votre compte.
          </p>
        </section>

        <section className="security-section">
          <h2>5. Que faire si votre compte est compromis ?</h2>
          <ol>
            <li>Essayez de modifier immédiatement votre mot de passe
              si vous avez encore accès au compte.</li>
            <li>Si vous n'arrivez plus à vous connecter, utilisez la
              procédure de récupération du compte lorsqu'elle est disponible.</li>
            <li>Signalez le problème à l'assistance AgriConnect.</li>
            <li>Informez l'assistance de toute activité suspecte observée.</li>
            <li>Si votre adresse e-mail est également compromise,
              sécurisez-la auprès de son fournisseur.</li>
          </ol>
        </section>

        <section className="security-section">
          <h2>6. Protection de vos appareils</h2>
          <ul>
            <li>Utilisez un verrouillage par code, empreinte digitale
              ou reconnaissance faciale sur votre téléphone.</li>
            <li>Maintenez votre système et votre navigateur à jour.</li>
            <li>Évitez les applications provenant de sources inconnues.</li>
            <li>Ne laissez pas votre compte ouvert sur un appareil
              auquel d'autres personnes ont accès.</li>
          </ul>
        </section>

        <section className="security-section">
          <h2>7. Vérification en deux étapes</h2>
          <p>
            La vérification en deux étapes est une protection supplémentaire
            qui peut demander une seconde confirmation lors de la connexion.
          </p>
          <p>
            Cette fonctionnalité sera présentée comme disponible uniquement
            lorsqu'elle aura été effectivement développée et activée
            sur AgriConnect.
          </p>
        </section>

        <section className="security-section">
          <h2>8. Responsabilité de l'utilisateur</h2>
          <p>
            Chaque utilisateur doit prendre les précautions raisonnables
            pour protéger ses identifiants et les appareils utilisés
            pour accéder à AgriConnect.
          </p>
          <p>
            Tout incident de sécurité doit être signalé dès que possible.
          </p>
        </section>

        <section className="security-section">
          <h2>9. Engagement d'AgriConnect</h2>
          <p>
            AgriConnect s'engage à mettre en œuvre des mesures techniques
            et organisationnelles raisonnables pour protéger les comptes
            et les données personnelles des utilisateurs, conformément
            aux obligations légales applicables.
          </p>
          <p>
            Aucun système informatique ne pouvant garantir une sécurité
            absolue, les utilisateurs sont également invités à respecter
            les recommandations de cette page.
          </p>
        </section>

        <section className="security-section">
          <h2>10. Signalement d'un problème de sécurité</h2>
          <p>
            Si vous pensez que votre compte a été piraté ou que vos
            informations sont utilisées sans votre autorisation,
            contactez l'assistance AgriConnect.
          </p>
          <Link to="/messages" className="security-support-link">
            Contacter l'assistance
          </Link>
        </section>

        <footer className="security-footer">
          <p>AgriConnect — La marketplace agricole de la sous-région.</p>
          <Link to="/legal/privacy">
            Consulter la politique de confidentialité
          </Link>
          <br />
          <Link to="/legal/terms">
            Consulter les conditions générales d'utilisation
          </Link>
        </footer>

      </div>
    </div>
  );
}

export default AccountSecurity;
