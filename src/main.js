import Boot from "./Boot.js";
import Preloader from "./Preloader.js";
import LoginMenu from "./LoginMenu.js";
import MainMenu from "./MainMenu.js";
import UpgradeMenu from "./UpgradeMenu.js"
import MainGame from "./Game.js";
import PlayerGuide from "./PlayerGuideMenu.js";
import Credits from "./CreditMenu.js";

// Set config object for the game
const config = {
    type: Phaser.AUTO,
    parent: 'assignment2',
    width: 960,
    height: 540,
    pixelArt: true,
    physics: {
        default: 'arcade',
        arcade: {debug: false}
    },
    dom: {
        createContainer: true
    }, 
    scene: [Boot, Preloader, LoginMenu, MainMenu, UpgradeMenu, MainGame, PlayerGuide, Credits]
};

// Start game
let game = new Phaser.Game(config);
