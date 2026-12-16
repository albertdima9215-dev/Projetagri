
import { Link } from "react-router-dom";
import "../css/user-rules.css";

function UserRules() {
  return (
    <div className="user-rules-page">
      <div className="user-rules-container">
        <Link to="/settings" className="rules-back">
          ← Retour aux paramètres
        </Link>

        <header className="rules-header">
          <span className="rules-label">AGRICONNECT</span>
          <h1>Règlement des acheteurs et des vendeurs</h1>
          <p>
            Les règles à respecter pour effectuer des achats et vendre
            en toute confiance sur AgriConnect.
          </p>
          <small>Version 1.0 — 15 décembre 2026</small>
        </header>

        <section className="rules-section">
          <h2>Article 1 — Objet du règlement</h2>
          <p>
            Le présent règlement définit les règles de conduite et les
            obligations applicables aux acheteurs et aux vendeurs utilisant
            AgriConnect. Il complète les Conditions Générales d’Utilisation
            de la plateforme.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 2 — Obligations des vendeurs</h2>
          <p>Tout vendeur s'engage à :</p>
          <ul>
            <li>Fournir des informations exactes sur son identité.</li>
            <li>Publier des produits réellement disponibles à la vente.</li>
            <li>Présenter des photos fidèles aux produits proposés.</li>
            <li>Indiquer clairement les prix, unités et quantités.</li>
            <li>Actualiser régulièrement ses stocks.</li>
            <li>Répondre aux commandes et messages des acheteurs.</li>
            <li>Respecter les engagements pris envers les acheteurs.</li>
            <li>Informer rapidement l'acheteur en cas de difficulté.</li>
          </ul>
        </section>

        <section className="rules-section">
          <h2>Article 3 — Obligations des acheteurs</h2>
          <p>Tout acheteur s'engage à :</p>
          <ul>
            <li>Fournir des informations de contact exactes.</li>
            <li>Vérifier les caractéristiques et les quantités commandées.</li>
            <li>Ne passer que des commandes sérieuses.</li>
            <li>Respecter les conditions convenues avec le vendeur.</li>
            <li>Rester joignable pour le suivi de sa commande.</li>
            <li>Signaler rapidement tout problème rencontré.</li>
          </ul>
        </section>

        <section className="rules-section">
          <h2>Article 4 — Qualité et conformité des produits</h2>
          <p>
            Le vendeur doit décrire honnêtement l'état, la qualité,
            l'origine et les caractéristiques des produits proposés.
            Toute différence importante entre la description et le produit
            livré doit être signalée.
          </p>
          <p>
            Les produits agricoles doivent être présentés avec des
            informations suffisamment précises pour permettre à l'acheteur
            de prendre une décision éclairée.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 5 — Prix, unités et disponibilité</h2>
          <ul>
            <li>Les prix doivent être clairement indiqués.</li>
            <li>Les unités de vente doivent être précisées : kilogramme,
              sac, tonne, pièce ou lot.</li>
            <li>Les frais supplémentaires éventuels doivent être annoncés
              avant la conclusion de la vente.</li>
            <li>Le vendeur doit actualiser ses prix et ses stocks.</li>
            <li>Une commande ne doit pas être confirmée si le produit
              n'est pas disponible.</li>
          </ul>
        </section>

        <section className="rules-section">
          <h2>Article 6 — Commandes et confirmations</h2>
          <p>
            Lorsqu'un acheteur passe une commande, le vendeur doit examiner
            la demande et mettre à jour son statut dans la plateforme.
          </p>
          <p>
            Les statuts peuvent notamment être : en attente, confirmée,
            expédiée, livrée ou annulée.
          </p>
          <p>
            Une commande enregistrée ne signifie pas automatiquement que
            le vendeur l'a acceptée. L'acheteur doit attendre la confirmation
            du vendeur.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 7 — Paiements</h2>
          <p>
            Les modalités de paiement sont celles convenues entre l'acheteur
            et le vendeur, dans le respect des fonctionnalités disponibles
            sur AgriConnect et des lois applicables dans leur pays.
          </p>
          <p>
            Les utilisateurs ne doivent pas prétendre qu'un paiement a été
            effectué sans disposer d'une preuve vérifiable.
          </p>
          <p>
            Toute fonctionnalité de paiement électronique éventuellement
            ajoutée à la plateforme fera l'objet de conditions spécifiques.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 8 — Livraison et suivi</h2>
          <ul>
            <li>Les parties doivent convenir des modalités de livraison.</li>
            <li>Le vendeur doit communiquer les informations utiles
              concernant l'expédition.</li>
            <li>Un numéro de suivi doit être renseigné lorsqu'un service
              de suivi est utilisé.</li>
            <li>L'acheteur doit signaler tout retard ou problème de réception.</li>
            <li>Le statut « livrée » doit être utilisé uniquement lorsque
              la livraison a effectivement eu lieu.</li>
          </ul>
        </section>

        <section className="rules-section">
          <h2>Article 9 — Annulation et remboursement</h2>
          <p>
            Toute demande d'annulation doit être communiquée rapidement
            à l'autre partie. Les conditions d'annulation dépendent de
            l'état de la commande, des accords conclus et des règles
            applicables dans le pays concerné.
          </p>
          <p>
            Lorsqu'un remboursement est dû, les parties doivent convenir
            de ses modalités ou appliquer les dispositions légales
            applicables. AgriConnect ne garantit pas un remboursement
            automatique lorsqu'aucun service de paiement correspondant
            n'est activé.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 10 — Comportements interdits</h2>
          <p>Il est strictement interdit de :</p>
          <ul>
            <li>Publier de fausses annonces ou de faux produits.</li>
            <li>Utiliser de fausses identités ou de faux documents.</li>
            <li>Escroquer ou tenter de tromper un autre utilisateur.</li>
            <li>Publier des produits illégaux ou interdits.</li>
            <li>Manipuler les avis et évaluations.</li>
            <li>Harceler, menacer ou insulter d'autres utilisateurs.</li>
            <li>Utiliser la plateforme pour des activités frauduleuses.</li>
            <li>Contourner les mesures de sécurité de la plateforme.</li>
          </ul>
        </section>

        <section className="rules-section">
          <h2>Article 11 — Avis et évaluations</h2>
          <p>
            Les utilisateurs doivent publier des avis honnêtes, respectueux
            et fondés sur une expérience réelle. Les faux avis, les menaces
            visant à obtenir une bonne note et les évaluations manipulées
            sont interdits.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 12 — Réclamations et litiges</h2>
          <p>
            En cas de désaccord, l'acheteur et le vendeur sont invités à
            échanger de bonne foi afin de trouver une solution amiable.
            Ils peuvent également utiliser les moyens de contact ou
            d'assistance mis à disposition sur AgriConnect.
          </p>
          <p>
            Les droits des consommateurs et les recours prévus par les
            législations nationales restent applicables.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 13 — Sanctions</h2>
          <p>
            En cas de violation du présent règlement, AgriConnect peut,
            selon la gravité des faits et dans les limites autorisées
            par la loi :
          </p>
          <ul>
            <li>Adresser un avertissement à l'utilisateur.</li>
            <li>Retirer une annonce non conforme.</li>
            <li>Limiter temporairement certaines fonctionnalités.</li>
            <li>Suspendre un compte.</li>
            <li>Fermer un compte en cas de violation grave ou répétée.</li>
          </ul>
          <p>
            Les mesures prises doivent respecter les droits de l'utilisateur
            et les obligations légales applicables.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 14 — Application dans les différents pays</h2>
          <p>
            AgriConnect est destinée à fonctionner dans plusieurs pays
            africains, notamment le Sénégal, le Burkina Faso, le Mali et
            la Côte d'Ivoire.
          </p>
          <p>
            Les utilisateurs doivent respecter les lois applicables dans
            leur pays, notamment en matière de commerce, de protection
            des consommateurs, de produits agricoles et de transactions
            électroniques.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 15 — Modification du règlement</h2>
          <p>
            AgriConnect peut modifier le présent règlement pour tenir
            compte de l'évolution de ses services ou des obligations
            légales. La version actualisée sera publiée sur la plateforme.
          </p>
        </section>

        <section className="rules-section">
          <h2>Article 16 — Acceptation</h2>
          <p>
            L'utilisation des fonctionnalités d'achat et de vente
            implique l'engagement de respecter le présent règlement,
            sans préjudice des droits que la loi reconnaît aux utilisateurs.
          </p>
        </section>

        <footer className="rules-footer">
          <p>AgriConnect — La marketplace agricole de la sous-région.</p>
          <Link to="/legal/terms">Consulter les Conditions Générales d'Utilisation</Link>
          <br />
          <Link to="/legal/privacy">Consulter la Politique de confidentialité</Link>
        </footer>
      </div>
    </div>
  );
}

export default UserRules;
