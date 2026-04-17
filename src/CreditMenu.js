import ButtonUtil from "./ButtonUtil.js";

export default class Credits extends Phaser.Scene {
    constructor() {
        super('Credits');
    }

    /**
     * create
     * 
     * run immediatly after scene is construced, displays the background and and makes the buttons   
     * 
     * called by: 
     * 
     * calls: this.add.image(number, number, string), image.setScale(number), ButtonUtil.makeButton(scene, string, number, number), 
     * this.input.on({Phaser.Types.Input.EventData|string}, function), ButtonUtil.setButtonFrame(object, {string|number}), this.scene.start(string)
     * 
     * @param 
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

        const text = this.cache.text.get('credits');
        this.add.text(10, 90, text, {font: '14px', fill: '#000000'});
    }
}