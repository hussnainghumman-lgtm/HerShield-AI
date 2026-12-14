import aiPillarImg from "./images/pillar_ai_assistant_1797270399296.jpg";
import contactsPillarImg from "./images/pillar_contacts_network_1797270399401.jpg";
import locationPillarImg from "./images/pillar_location_help_1797270401817.jpg";
import educationPillarImg from "./images/pillar_education_awareness_1797270402372.jpg";
import healthPillarImg from "./images/pillar_womens_health_1797270401489.jpg";

export const CARD_IMAGE_CYCLE = [
  aiPillarImg,
  locationPillarImg,
  contactsPillarImg,
  educationPillarImg,
  healthPillarImg,
];

export const CARD_POSITIONS = [
  "object-center",
  "object-right",
  "object-top",
  "object-left",
  "object-bottom",
];

export function getArtworkForTopic(text = "", fallbackImage = aiPillarImg, index = 0) {
  const normalized = String(text || "").toLowerCase();
  const position = CARD_POSITIONS[index % CARD_POSITIONS.length];

  if (
    /travel|transit|commute|route|location|map|walk|stay|hotel|street|night|safe space/.test(
      normalized
    )
  ) {
    return { image: locationPillarImg, position };
  }
  if (
    /contact|network|bystander|community|trusted|family|friend|alert|circle|support/.test(
      normalized
    )
  ) {
    return { image: contactsPillarImg, position };
  }
  if (
    /health|wellness|cycle|pcos|endo|sleep|pain|fatigue|doctor|clinic|care|hormone|menstru|peri|postpartum/.test(
      normalized
    )
  ) {
    return { image: healthPillarImg, position };
  }
  if (
    /learn|right|awareness|boundary|boundaries|self-defen|defen|report|educat|scenar/.test(
      normalized
    )
  ) {
    return { image: educationPillarImg, position };
  }
  if (
    /digital|privacy|online|cyber|password|two-factor|2fa|social|metadata|account|ai|plan/.test(
      normalized
    )
  ) {
    return { image: aiPillarImg, position };
  }

  return {
    image: fallbackImage || CARD_IMAGE_CYCLE[index % CARD_IMAGE_CYCLE.length],
    position,
  };
}

export {
  aiPillarImg,
  contactsPillarImg,
  locationPillarImg,
  educationPillarImg,
  healthPillarImg,
};

