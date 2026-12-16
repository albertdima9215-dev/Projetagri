
import { Link } from "react-router-dom";
import "../css/terms.css";

function Terms() {
  return (
    <div className="terms-page">

      <div className="terms-top">
        <Link to="/settings" className="terms-back">
          ← Retour aux paramètres
        </Link>

        <div className="terms-heading">
          <span className="terms-icon">⚖️</span>
          <h1>Conditions générales d'utilisation</h1>
          <p>
            Les règles qui encadrent l'utilisation
            de la plateforme AgriConnect.
          </p>
        </div>

        <div className="terms-meta">
          <span>Version 1.0</span>
          <span>15 décembre 2026</span>
        </div>
      </div>

      <article className="terms-document">

        <h2>CONDITIONS GÉNÉRALES D'UTILISATION D'AGRICONNECT</h2>

        <h3>1. Présentation de la plateforme</h3>

        <p>
          AgriConnect est une plateforme numérique destinée
          à faciliter la mise en relation entre producteurs
          agricoles, commerçants, fournisseurs, acheteurs et
          autres acteurs du secteur agricole.
        </p>

        <p>
          Elle permet notamment de publier des produits,
          consulter des offres, rechercher des fournisseurs,
          communiquer entre utilisateurs, passer des commandes
          et suivre les transactions réalisées entre acheteurs
          et vendeurs.
        </p>

        <p>
          AgriConnect est une plateforme d'intermédiation
          commerciale. Sauf indication contraire expresse,
          AgriConnect n'est ni le vendeur ni l'acheteur des
          produits publiés par les utilisateurs.
        </p>

        <h3>2. Objet et champ d'application</h3>

        <p>
          Les présentes Conditions générales d'utilisation
          définissent les modalités d'accès et d'utilisation
          des services proposés sur AgriConnect.
        </p>

        <p>
          Elles s'appliquent à toute personne qui visite
          la plateforme, crée un compte ou utilise ses
          fonctionnalités, notamment les acheteurs, vendeurs,
          producteurs et fournisseurs.
        </p>

        <p>
          L'utilisation de la plateforme implique la prise
          de connaissance des présentes conditions.
          Lorsque la loi exige un consentement exprès,
          celui-ci sera recueilli séparément.
        </p>

        <h3>3. Conditions d'inscription</h3>

        <p>
          Certaines fonctionnalités d'AgriConnect nécessitent
          la création d'un compte utilisateur.
        </p>

        <p>Lors de l'inscription, l'utilisateur s'engage à :</p>

        <ul>
          <li>Fournir des informations exactes, complètes et à jour.</li>
          <li>Utiliser un numéro de téléphone ou une adresse électronique valide lorsque cela est demandé.</li>
          <li>Ne pas usurper l'identité d'une autre personne.</li>
          <li>Ne pas créer de comptes dans un but frauduleux.</li>
          <li>Mettre à jour ses informations en cas de changement.</li>
        </ul>

        <p>
          AgriConnect peut demander des informations
          complémentaires lorsque cela est nécessaire
          pour vérifier un compte ou prévenir les fraudes,
          dans le respect des lois applicables.
        </p>

        <h3>4. Gestion et sécurité du compte</h3>

        <p>
          Chaque utilisateur est responsable de la
          confidentialité de ses identifiants de connexion
          et des activités réalisées depuis son compte,
          sous réserve des responsabilités qui peuvent
          incomber à AgriConnect ou à un tiers.
        </p>

        <p>L'utilisateur doit notamment :</p>

        <ul>
          <li>Choisir un mot de passe suffisamment sécurisé.</li>
          <li>Ne pas communiquer ses identifiants à des tiers.</li>
          <li>Signaler rapidement toute utilisation suspecte de son compte.</li>
          <li>Se déconnecter lorsqu'il utilise un appareil partagé.</li>
        </ul>

        <p>
          AgriConnect peut prendre des mesures de sécurité
          appropriées lorsqu'un compte présente un risque
          d'utilisation frauduleuse.
        </p>

        <h3>5. Règles applicables aux vendeurs</h3>

        <p>
          Tout utilisateur qui publie des produits sur
          AgriConnect est considéré comme vendeur dans
          le cadre des présentes conditions.
        </p>

        <p>Le vendeur s'engage à :</p>

        <ul>
          <li>Publier uniquement des produits qu'il est autorisé à commercialiser.</li>
          <li>Fournir des descriptions exactes et non trompeuses.</li>
          <li>Afficher des prix et des unités de vente compréhensibles.</li>
          <li>Indiquer des quantités disponibles aussi exactes que possible.</li>
          <li>Publier des photographies représentatives des produits proposés.</li>
          <li>Actualiser les annonces lorsque les prix ou les stocks changent.</li>
          <li>Répondre de bonne foi aux demandes des acheteurs.</li>
          <li>Respecter les engagements pris envers les acheteurs.</li>
          <li>Respecter les lois commerciales, sanitaires et fiscales applicables.</li>
        </ul>

        <p>
          Le vendeur demeure responsable de la conformité,
          de la qualité, de la disponibilité et de la
          commercialisation légale de ses produits.
        </p>

        <h3>6. Règles applicables aux acheteurs</h3>

        <p>
          L'acheteur s'engage à utiliser AgriConnect
          de manière loyale et responsable.
        </p>

        <p>Il doit notamment :</p>

        <ul>
          <li>Fournir des informations de commande exactes.</li>
          <li>Vérifier les caractéristiques et quantités des produits.</li>
          <li>Respecter les engagements de commande qu'il confirme.</li>
          <li>Communiquer de bonne foi avec les vendeurs.</li>
          <li>Ne pas effectuer de commandes frauduleuses ou abusives.</li>
          <li>Signaler les problèmes rencontrés par les moyens prévus.</li>
        </ul>

        <h3>7. Publication des produits</h3>

        <p>
          Les vendeurs peuvent publier des annonces sous
          réserve du respect des règles de la plateforme
          et de la réglementation applicable.
        </p>

        <p>Il est interdit de publier notamment :</p>

        <ul>
          <li>Des produits interdits par la loi.</li>
          <li>Des produits volés ou issus d'une activité illicite.</li>
          <li>Des annonces mensongères ou trompeuses.</li>
          <li>Des produits dont la commercialisation nécessite une autorisation non détenue.</li>
          <li>Des contenus portant atteinte aux droits d'autrui.</li>
          <li>Des annonces destinées à escroquer les utilisateurs.</li>
        </ul>

        <p>
          AgriConnect peut retirer ou rendre inaccessible
          une annonce lorsqu'elle semble contraire aux
          présentes conditions ou à la réglementation applicable.
        </p>

        <h3>8. Commandes et transactions</h3>

        <p>
          Les commandes réalisées sur AgriConnect mettent
          en relation un acheteur et un vendeur.
        </p>

        <p>
          Les informations présentées dans la commande,
          notamment les produits, quantités, prix et
          coordonnées utiles, doivent être vérifiées
          par les parties.
        </p>

        <p>
          Sauf mention contraire, la vente est conclue
          entre l'acheteur et le vendeur selon les modalités
          qu'ils acceptent et conformément à la législation
          applicable.
        </p>

        <p>
          L'enregistrement d'une commande sur la plateforme
          ne signifie pas nécessairement qu'elle a été
          acceptée ou payée. Son statut doit être consulté
          dans l'espace de suivi prévu à cet effet.
        </p>

        <h3>9. Prix et paiements</h3>

        <p>
          Les prix des produits sont fixés par les vendeurs,
          sauf indication contraire clairement présentée
          sur la plateforme.
        </p>

        <p>
          Les utilisateurs doivent vérifier le prix total,
          les quantités, les frais éventuels et les modalités
          de paiement avant de confirmer une transaction.
        </p>

        <p>
          Lorsqu'un service de paiement électronique est
          activé, son utilisation est soumise aux conditions
          du prestataire concerné ainsi qu'aux règles
          applicables dans le pays de la transaction.
        </p>

        <p>
          AgriConnect ne garantit pas le traitement d'un
          paiement lorsque celui-ci dépend d'un prestataire
          financier ou d'un établissement tiers.
        </p>

        <h3>10. Livraison et réception des produits</h3>

        <p>
          Les modalités de livraison ou de retrait sont
          définies entre l'acheteur et le vendeur, sauf
          lorsqu'un service spécifique de livraison est
          expressément proposé par AgriConnect.
        </p>

        <p>
          Les parties doivent convenir des délais, du lieu
          de livraison, des frais et des modalités de réception.
        </p>

        <p>
          L'acheteur est invité à vérifier les produits
          reçus et à signaler rapidement toute différence
          importante par rapport à la commande.
        </p>

        <h3>11. Annulation et remboursement</h3>

        <p>
          Les conditions d'annulation dépendent du statut
          de la commande, des engagements des parties et
          des dispositions légales applicables.
        </p>

        <p>
          Les demandes de remboursement doivent être
          examinées au regard du moyen de paiement utilisé,
          de la situation de la commande et des règles
          applicables à la transaction.
        </p>

        <p>
          AgriConnect peut faciliter la communication
          entre les parties sans se substituer automatiquement
          au vendeur ou au prestataire de paiement.
        </p>

        <h3>12. Avis et évaluations</h3>

        <p>
          Les utilisateurs peuvent être autorisés à publier
          des avis et évaluations sur leur expérience.
        </p>

        <p>Les avis doivent :</p>

        <ul>
          <li>Correspondre à une expérience réelle.</li>
          <li>Être honnêtes et de bonne foi.</li>
          <li>Ne pas contenir d'insultes ou de menaces.</li>
          <li>Ne pas diffuser de données personnelles sans autorisation.</li>
          <li>Ne pas être utilisés pour manipuler artificiellement les évaluations.</li>
        </ul>

        <h3>13. Fraudes et activités interdites</h3>

        <p>
          Il est strictement interdit d'utiliser AgriConnect
          pour commettre ou faciliter une activité illégale,
          frauduleuse ou portant atteinte aux droits d'autrui.
        </p>

        <p>Il est notamment interdit de :</p>

        <ul>
          <li>Usurper l'identité d'une autre personne.</li>
          <li>Publier de fausses annonces.</li>
          <li>Organiser des escroqueries ou manipuler les transactions.</li>
          <li>Diffuser des logiciels malveillants.</li>
          <li>Tenter d'accéder sans autorisation aux comptes ou systèmes.</li>
          <li>Harceler ou menacer d'autres utilisateurs.</li>
          <li>Contourner les mesures de sécurité de la plateforme.</li>
          <li>Utiliser la plateforme pour blanchir des fonds ou financer une activité criminelle.</li>
        </ul>

        <h3>14. Suspension et suppression des comptes</h3>

        <p>
          En cas de violation des présentes conditions,
          AgriConnect peut prendre des mesures proportionnées
          à la gravité et à la répétition des faits.
        </p>

        <p>Ces mesures peuvent comprendre :</p>

        <ul>
          <li>Un avertissement.</li>
          <li>Le retrait temporaire ou définitif d'une annonce.</li>
          <li>La limitation de certaines fonctionnalités.</li>
          <li>La suspension temporaire d'un compte.</li>
          <li>La fermeture d'un compte dans les conditions légales applicables.</li>
        </ul>

        <p>
          Lorsque cela est possible et approprié, l'utilisateur
          sera informé des motifs de la mesure et des moyens
          de présenter ses observations ou de contester
          la décision.
        </p>

        <h3>15. Responsabilité de la plateforme</h3>

        <p>
          AgriConnect met en œuvre des moyens raisonnables
          pour assurer le fonctionnement et la sécurité
          de ses services.
        </p>

        <p>
          Toutefois, dans la mesure autorisée par la loi,
          la plateforme ne garantit pas :
        </p>

        <ul>
          <li>La disponibilité permanente et ininterrompue du service.</li>
          <li>L'exactitude de toutes les annonces publiées par les utilisateurs.</li>
          <li>La qualité ou la conformité des produits vendus par les utilisateurs.</li>
          <li>L'exécution parfaite de chaque transaction entre acheteurs et vendeurs.</li>
        </ul>

        <p>
          Cette disposition ne limite pas les responsabilités
          qu'AgriConnect ne peut légalement exclure, notamment
          en cas de faute qui lui est imputable.
        </p>

        <h3>16. Propriété intellectuelle</h3>

        <p>
          Les éléments propres à AgriConnect, notamment
          son nom, son logo, son identité visuelle,
          son interface, ses textes et ses développements
          logiciels, sont protégés par les droits applicables.
        </p>

        <p>
          Toute reproduction, utilisation ou exploitation
          non autorisée de ces éléments est interdite.
        </p>

        <p>
          Les utilisateurs conservent leurs droits sur
          les contenus qu'ils publient. Ils autorisent
          toutefois AgriConnect à les utiliser dans la
          mesure nécessaire à l'affichage, à l'hébergement
          et au fonctionnement des services, conformément
          aux lois applicables.
        </p>

        <h3>17. Réclamations et litiges</h3>

        <p>
          En cas de difficulté entre acheteur et vendeur,
          les parties sont invitées à rechercher une solution
          amiable en premier lieu.
        </p>

        <p>
          AgriConnect peut faciliter les échanges et
          recevoir les signalements dans le cadre de ses
          procédures internes.
        </p>

        <p>
          Les utilisateurs conservent le droit de saisir
          les autorités ou juridictions compétentes
          conformément à la législation applicable.
        </p>

        <h3>18. Modification des conditions</h3>

        <p>
          AgriConnect peut modifier les présentes conditions
          pour tenir compte de l'évolution de ses services,
          de ses fonctionnalités ou des dispositions légales.
        </p>

        <p>
          Les modifications importantes seront portées
          à la connaissance des utilisateurs par un moyen
          approprié.
        </p>

        <p>
          La version applicable et sa date de mise à jour
          seront indiquées sur la plateforme.
        </p>

        <h3>19. Droit applicable et dispositions nationales</h3>

        <p>
          AgriConnect est destinée à être utilisée dans
          plusieurs pays africains, notamment le Sénégal,
          le Burkina Faso, le Mali et la Côte d'Ivoire.
        </p>

        <p>
          Les présentes conditions doivent être interprétées
          conformément aux règles impératives applicables
          dans le pays concerné par l'utilisateur ou
          la transaction.
        </p>

        <p>
          Aucune disposition des présentes conditions
          n'a pour objet de priver un utilisateur des
          droits dont il bénéficie en vertu des lois
          impératives applicables.
        </p>

        <p>
          Les dispositions particulières propres à chaque
          pays pourront être précisées dans des annexes
          nationales.
        </p>

        <h3>20. Contact et entrée en vigueur</h3>

        <p>
          Pour toute question relative aux présentes
          conditions, les utilisateurs pourront contacter
          AgriConnect par les coordonnées officielles
          qui seront publiées sur la plateforme.
        </p>

        <p>
          Les présentes Conditions générales d'utilisation
          entrent en vigueur à compter de leur publication
          sur AgriConnect.
        </p>

        <div className="terms-signature">
          <strong>AGRICONNECT</strong>
          <p>
            La plateforme agricole qui connecte les acteurs
            du monde rural africain.
          </p>
        </div>

      </article>

      <div className="terms-bottom">
        <Link to="/settings">
          ← Retour aux paramètres
        </Link>
      </div>

    </div>
  );
}

export default Terms;
