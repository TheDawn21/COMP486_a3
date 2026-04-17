import ButtonUtil from "./ButtonUtil.js";

export default class MainMenu extends Phaser.Scene {
    constructor() {
        super("MainMenu");
    }

    /**
     * create
     * 
     * make and display buttons to start the game or look through other menus
     * 
     * called by:
     * 
     * calls: this.add.image(number, number, string), object.setScale(number), ButtonUtil.makeButton(scene, string, number, number), this.input.on({Phaser.Types.Input.EventData|string}, function), 
     * ButtonUtil.setButtonFrame(object, number), this.scene.start(string), this.registry.set(string, *)
     */
    create() {
        this.add.image(480, 270, 'bg1').setScale(3.6);

        ButtonUtil.makeButton(this, 'Start', 480, 270);
        ButtonUtil.makeButton(this, 'Player Guide', 480, 270+90);
        ButtonUtil.makeButton(this, 'Credits', 480, 270+180);


        this.input.on('gameobjectover', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 1);
        });
        this.input.on('gameobjectout', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 0);
        });
        this.input.on('gameobjectdown', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 2);
            switch(button.name) {
                case 'Start':
                    this.registry.set('playerData', {
                        'health': 3,
                        'damage': 1,
                        'level': 15,
                        'credits': 1000,
                        'dark': 2,
                        'fire': 2,
                        'lightning': 2
                    });
                    this.scene.start('UpgradeMenu');
                    break;
                case 'Player Guide':
                    this.scene.start('PlayerGuide');
                    break;
                case 'Credits':
                    this.scene.start('Credits');
                    break;
            }
        });
    }
}

