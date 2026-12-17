import { createBackButton } from "./backButton.js";
import { createCharacter } from "./class.js";
import { createTitle } from "./title.js";

export const chooseClassImageUrl = "/img/baggrounds/ClassChoice.png";

function createClassOption({
  name,
  direction,
  damage,
  hp,
  position,
  onSelect,
}) {
  const option = document.createElement("button");
  option.type = "button";
  option.className = `choose-class__option choose-class__option--${position}`;
  option.setAttribute("aria-label", `Choose ${name}`);
  option.addEventListener("click", () => onSelect(name));

  const heading = document.createElement("h2");
  heading.className = "choose-class__name";
  heading.textContent = name.toUpperCase();

  const character = createCharacter(name, direction, {
    className: "choose-class__character",
  });

  const stats = document.createElement("div");
  stats.className = "choose-class__stats";

  const damageStat = document.createElement("p");
  damageStat.textContent = `BASE DMG = ${damage}`;

  const hpStat = document.createElement("p");
  hpStat.textContent = `BASE HP = ${hp}`;

  stats.append(damageStat, hpStat);
  option.append(heading, character, stats);
  return option;
}

export function createChooseClass(onSelect, onBack) {
  const page = document.createElement("main");
  page.className = "choose-class";

  const background = document.createElement("div");
  background.className = "choose-class__background";

  const backgroundImage = document.createElement("img");
  backgroundImage.className = "choose-class__image";
  backgroundImage.src = chooseClassImageUrl;
  backgroundImage.alt = "";
  backgroundImage.setAttribute("aria-hidden", "true");

  const title = createTitle();
  const mage = createClassOption({
    name: "Mage",
    direction: "right",
    damage: 12,
    hp: 85,
    position: "mage",
    onSelect,
  });
  const knight = createClassOption({
    name: "Knight",
    direction: "left",
    damage: 8,
    hp: 125,
    position: "knight",
    onSelect,
  });
  const ranger = createClassOption({
    name: "Ranger",
    direction: "left",
    damage: 10,
    hp: 100,
    position: "ranger",
    onSelect,
  });

  background.append(backgroundImage, mage, knight, ranger, title);
  page.append(createBackButton(onBack), background);
  return page;
}

export function mountChooseClass(root, onSelect, onBack) {
  root.replaceChildren(createChooseClass(onSelect, onBack));
}
