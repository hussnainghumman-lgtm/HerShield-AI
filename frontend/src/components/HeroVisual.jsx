import React from "react";
import homeDay from "../assets/illustrations/home.svg";
import homeNight from "../assets/illustrations/home-night.svg";
import eduDay from "../assets/illustrations/education.svg";
import eduNight from "../assets/illustrations/education-night.svg";
import resDay from "../assets/illustrations/resources.svg";
import resNight from "../assets/illustrations/resources-night.svg";
import healthDay from "../assets/illustrations/health.svg";
import healthNight from "../assets/illustrations/health-night.svg";

// HerShield's own illustrations for the page banners (drawn for the app,
// free to use). Each has a day and a night version that follows the theme.
const ART = {
  home: [homeDay, homeNight],
  education: [eduDay, eduNight],
  resources: [resDay, resNight],
  health: [healthDay, healthNight],
};

export default function HeroVisual({ page, className = "" }) {
  const [day, night] = ART[page] || ART.home;
  const wrapper = /\babsolute\b/.test(className) ? className : `relative ${className}`;
  return (
    <div className={wrapper} aria-hidden="true">
      <img src={day} alt="" className="w-full h-full object-contain dark:hidden" />
      <img src={night} alt="" className="w-full h-full object-contain hidden dark:block" />
    </div>
  );
}
