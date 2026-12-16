
import { Link } from "react-router-dom";
import "../css/dispute-policy.css";

function DisputePolicy() {
  return (
    <div className="dispute-page">
      <div className="dispute-container">

        <Link to="/settings" className="dispute-back">
          ← Retour aux paramètres
        </Link>

        <header className="dispute-header">
          <span>AGRICONNECT</span>
          <h1>Politique de gestion des litiges et remboursements</h1>
          <p>
            Une procédure claire pour accompagner les acheteurs et les
            vendeurs en cas de désaccord concernant une transaction.
          </p>
          <small>Version 1.0 — 16 décembre 2026</small>
        </header>

        <section className="dispute-section">
          <h2>Article 1 — Objet</h2>
          <p>
            La présente politique définit les procédures applicables
            lorsqu'un désaccord survient entre un acheteur et un vendeur
            utilisant AgriConnect.
          </p>
          <p>
            Elle précise les modalités de réclamation, de traitement des
            litiges, d'annulation des commandes et de demande de remboursement.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 2 — Situations pouvant faire l'objet d'une réclamation</h2>
          <p>Une réclamation peut notamment concerner :</p>
          <ul>
            <li>Un produit non reçu après la commande.</li>
            <li>Un produit différent de celui présenté dans l'annonce.</li>
            <li>Une quantité livrée inférieure à la quantité commandée.</li>
            <li>Un produit présentant un défaut ou une qualité non conforme.</li>
            <li>Une commande confirmée puis non exécutée.</li>
            <li>Un retard important de livraison.</li>
            <li>Un paiement contesté ou une demande de remboursement.</li>
            <li>Tout autre désaccord lié à une transaction effectuée entre utilisateurs.</li>
          </ul>
        </section>

        <section className="dispute-section">
          <h2>Article 3 — Dépôt d'une réclamation</h2>
          <p>
            L'utilisateur qui rencontre un problème doit contacter l'autre
            partie afin de rechercher une solution amiable.
          </p>
          <p>
            Si le désaccord persiste, il peut contacter l'assistance
            AgriConnect en communiquant :
          </p>
          <ul>
            <li>Son nom et les informations de son compte.</li>
            <li>La référence de la commande concernée.</li>
            <li>La nature précise du problème.</li>
            <li>La date de la commande ou de la livraison, si connue.</li>
            <li>Les preuves disponibles : photos, captures d'écran,
              justificatifs ou échanges de messages.</li>
          </ul>
        </section>

        <section className="dispute-section">
          <h2>Article 4 — Examen de la réclamation</h2>
          <p>
            AgriConnect peut examiner les informations communiquées par
            les parties afin de mieux comprendre le désaccord.
          </p>
          <p>
            Selon la situation, la plateforme peut demander des
            informations ou des justificatifs complémentaires à l'acheteur
            et au vendeur.
          </p>
          <p>
            Les éléments transmis sont examinés dans le respect des règles
            de confidentialité et des lois applicables.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 5 — Obligations du vendeur en cas de litige</h2>
          <p>Le vendeur concerné doit :</p>
          <ul>
            <li>Répondre de bonne foi aux demandes d'explication.</li>
            <li>Fournir les informations relatives à la commande.</li>
            <li>Présenter les justificatifs d'expédition ou de livraison
              disponibles.</li>
            <li>Signaler toute difficulté ayant empêché l'exécution de la commande.</li>
            <li>Collaborer à la recherche d'une solution raisonnable.</li>
          </ul>
        </section>

        <section className="dispute-section">
          <h2>Article 6 — Obligations de l'acheteur en cas de litige</h2>
          <p>L'acheteur doit :</p>
          <ul>
            <li>Décrire honnêtement le problème rencontré.</li>
            <li>Fournir les preuves disponibles.</li>
            <li>Répondre aux demandes d'informations complémentaires.</li>
            <li>Éviter toute fausse déclaration ou accusation non fondée.</li>
            <li>Conserver les justificatifs utiles à la résolution du litige.</li>
          </ul>
        </section>

        <section className="dispute-section">
          <h2>Article 7 — Commandes non livrées</h2>
          <p>
            Lorsqu'une commande n'est pas livrée, l'acheteur est invité
            à contacter le vendeur et à vérifier les informations de suivi
            disponibles.
          </p>
          <p>
            Le vendeur doit fournir les éléments permettant de vérifier
            l'état de l'expédition et expliquer tout retard ou incident.
          </p>
          <p>
            Si aucune solution n'est trouvée, l'acheteur peut transmettre
            une réclamation à AgriConnect.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 8 — Produits non conformes ou endommagés</h2>
          <p>
            En cas de produit non conforme, incomplet ou endommagé,
            l'acheteur doit, dans la mesure du possible, conserver le produit
            et prendre des photos permettant de constater le problème.
          </p>
          <p>
            Le vendeur et l'acheteur peuvent convenir d'une solution :
            remplacement, livraison du complément manquant, réduction
            du prix ou remboursement, selon les circonstances et les
            dispositions légales applicables.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 9 — Annulation d'une commande</h2>
          <p>
            Une demande d'annulation doit être communiquée rapidement
            à l'autre partie.
          </p>
          <p>
            La possibilité d'annuler une commande dépend notamment de
            son statut, de son niveau d'exécution, des engagements pris
            entre les parties et des règles applicables dans le pays concerné.
          </p>
          <p>
            Lorsqu'une commande est annulée dans AgriConnect, son statut
            doit être mis à jour conformément aux fonctionnalités de la
            plateforme. La gestion du stock doit également respecter
            les règles prévues par le système.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 10 — Conditions de remboursement</h2>
          <p>
            Un remboursement peut être demandé notamment lorsqu'un
            paiement a été effectué et que la vente ne peut pas être
            exécutée, ou lorsqu'un remboursement est justifié par les
            circonstances et la réglementation applicable.
          </p>
          <p>
            Le droit au remboursement et ses modalités dépendent du
            contrat conclu entre les parties, du moyen de paiement utilisé
            et des lois applicables.
          </p>
          <p>
            AgriConnect ne garantit pas un remboursement automatique.
            Lorsque le paiement est effectué directement entre l'acheteur
            et le vendeur, les parties doivent organiser le remboursement
            entre elles, sans préjudice des droits légaux de l'acheteur.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 11 — Intervention d'AgriConnect</h2>
          <p>
            AgriConnect agit principalement comme une plateforme de mise
            en relation et de facilitation des échanges entre acheteurs
            et vendeurs.
          </p>
          <p>
            Dans les limites de ses moyens et de ses obligations légales,
            la plateforme peut :
          </p>
          <ul>
            <li>Recevoir et examiner les réclamations.</li>
            <li>Demander des explications aux parties.</li>
            <li>Faciliter les échanges entre les utilisateurs.</li>
            <li>Signaler les comportements contraires à ses règles.</li>
            <li>Prendre des mesures sur les comptes en cas de violation
              de ses conditions d'utilisation.</li>
          </ul>
          <p>
            Sauf engagement spécifique ou obligation légale, AgriConnect
            ne se substitue pas au vendeur pour exécuter la vente et ne
            garantit pas le règlement financier d'un litige entre utilisateurs.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 12 — Délais de traitement</h2>
          <p>
            AgriConnect s'efforce de traiter les réclamations dans un
            délai raisonnable, en fonction de leur complexité, des
            informations disponibles et de la coopération des parties.
          </p>
          <p>
            Un délai précis de résolution ne peut être garanti pour toutes
            les situations. Les utilisateurs seront invités à fournir
            rapidement les informations nécessaires.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 13 — Réclamations abusives et fraude</h2>
          <p>
            Les fausses déclarations, les preuves falsifiées, les demandes
            de remboursement frauduleuses et les tentatives de manipulation
            du processus de réclamation sont interdites.
          </p>
          <p>
            En cas de comportement abusif, AgriConnect peut prendre les
            mesures prévues dans ses Conditions Générales d'Utilisation,
            dans le respect de la loi.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 14 — Recours et droits des utilisateurs</h2>
          <p>
            La procédure interne d'AgriConnect ne prive pas les utilisateurs
            de leur droit de saisir les autorités compétentes, les organismes
            de protection des consommateurs ou les juridictions compétentes.
          </p>
          <p>
            Les dispositions impératives de la législation applicable
            prévalent sur toute clause contraire de la présente politique.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 15 — Application dans les pays couverts</h2>
          <p>
            Cette politique est destinée aux utilisateurs d'AgriConnect,
            notamment au Sénégal, au Burkina Faso, au Mali et en Côte d'Ivoire.
          </p>
          <p>
            Son application tient compte des règles nationales applicables
            aux transactions, à la protection des consommateurs et aux
            remboursements.
          </p>
        </section>

        <section className="dispute-section">
          <h2>Article 16 — Modification de la politique</h2>
          <p>
            AgriConnect peut modifier cette politique en fonction de
            l'évolution de ses services, de ses procédures ou des
            obligations légales.
          </p>
          <p>
            La version actualisée sera publiée sur la plateforme.
          </p>
        </section>

        <footer className="dispute-footer">
          <p>AgriConnect — La marketplace agricole de la sous-région.</p>
          <Link to="/legal/terms">Conditions générales d'utilisation</Link>
          <br />
          <Link to="/legal/privacy">Politique de confidentialité</Link>
          <br />
          <Link to="/legal/rules">Règlement des acheteurs et vendeurs</Link>
        </footer>

      </div>
    </div>
  );
}

export default DisputePolicy;
