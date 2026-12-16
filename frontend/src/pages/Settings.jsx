
import { Link } from "react-router-dom";
import "../css/settings.css";

const settingsGroups = [
  {
    title: "Mon compte",
    items: [
      {
        icon: "👤",
        name: "Modifier mon profil",
        description: "Gérer mes informations personnelles",
        link: "/edit-profile",
      },
    ],
  },
  {
    title: "Confidentialité et sécurité",
    items: [
      {
        icon: "🔐",
        name: "Confidentialité",
        description: "Consulter les règles de protection des données",
        link: "/legal/privacy",
      },
      {
        icon: "🛡️",
        name: "Sécurité du compte",
        description: "Consulter les informations de sécurité",
        link: "/legal/security",
      },
    ],
  },
  {
    title: "Documents légaux",
    items: [
      {
        icon: "📄",
        name: "Politique de confidentialité",
        description: "Comment AgriConnect utilise vos données",
        link: "/legal/privacy",
      },
      {
        icon: "⚖️",
        name: "Conditions générales d'utilisation",
        description: "Les conditions d'utilisation de la plateforme",
        link: "/legal/terms",
      },
      {
        icon: "🛒",
        name: "Règlement acheteurs et vendeurs",
        description: "Les règles applicables aux transactions",
        link: "/legal/rules",
      },
      {
        icon: "⚠️",
        name: "Réclamations et litiges",
        description: "Signaler un problème et gérer les litiges",
        link: "/legal/disputes",
      },
    ],
  },
  {
    title: "Notifications",
    items: [
      {
        icon: "🔔",
        name: "Mes notifications",
        description: "Consulter mes alertes",
        link: "/notifications",
      },
    ],
  },
  {
    title: "Aide et assistance",
    items: [
      {
        icon: "💬",
        name: "Messages",
        description: "Contacter les autres utilisateurs",
        link: "/messages",
      },
    ],
  },
];

function Settings() {
  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Paramètres</h1>
        <p>
          Gérez votre compte, votre confidentialité
          et les préférences d'AgriConnect.
        </p>
      </div>

      <div className="settings-content">
        {settingsGroups.map((group, index) => (
          <section className="settings-group" key={index}>
            <h2>{group.title}</h2>

            <div className="settings-list">
              {group.items.map((item, itemIndex) => (
                <Link
                  to={item.link}
                  className="settings-item"
                  key={itemIndex}
                >
                  <span className="settings-icon">
                    {item.icon}
                  </span>

                  <div className="settings-item-info">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                  </div>

                  <span className="settings-arrow">
                    ›
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="settings-version">
        AgriConnect · Paramètres de la plateforme
      </div>
    </div>
  );
}

export default Settings;
