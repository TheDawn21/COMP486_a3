import ButtonUtil from "./ButtonUtil.js";

export default class PlayerGuide extends Phaser.Scene {
    constructor() {
        super("PlayerGuide");
    }

    /**
     * create
     * 
     * show the player guide from text file
     * 
     * called by:
     * 
     * calls: this.add.image(number, number, string), object.setScale(number), ButtonUtil.makeButton(scene, string, number, number), this.input.on({Phaser.Types.Input.EventData|string}, function), ButtonUtil.setButtonFrame(object, number),
     * this.scene.start(string), this.cache.text.get(string), this.add.text(number, number, string, Phaser.Types.GameObjects.Text.TextStyle)
     */
    create() {
        this.add.image(480, 270, 'bg1').setScale(3.6);
        ButtonUtil.makeButton(this, 'Back', 150, 45);
        
        this.input.on('gameobjectover', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 1);
        });
        this.input.on('gameobjectout', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 0);
        });
        this.input.on('gameobjectdown', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 2);
            this.scene.start('MainMenu');
        });

        const text = this.cache.text.get('playerGuide');
        this.add.text(10, 90, text, {font: '14px', fill: '#000000'});
    }
}