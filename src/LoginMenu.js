import ButtonUtil from "./ButtonUtil.js";

export default class LoginMenu extends Phaser.Scene {
    constructor() {
        super('LoginMenu');
    }

    /**
     * create
     * 
     * create the scene and add the text areas and buttons
     * 
     * called by:
     * 
     * calls: this.add.image(number, number, string), object.setScale(number), this.add.text(number, number, string, Phaser.Types.GameObjects.Text.TextStyle), object.setOrigin(number), this.add.dom(number, number) object.createFromCache(string), 
     * ButtonUtil.makeButton(scene, string, number, number), this.input.on({Phaser.Types.Input.EventData|string}, function), ButtonUtil.setButtonFrame(object, number), object.getChildByName(string), 
     * this.loginPlayer(string, string)
     */

    create() {
        const width = this.game.config.width;
        const height = this.game.config.height;

        this.add.image(480, 270, 'bg1').setScale(3.6);

        this.add.text(width/2, height/2, 'Player Login', {
            font: '32px Arial',
            color: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        // Text area for the player to enter their username and password
        const input = this.add.dom(width/2, height/2+75).createFromCache('userform');
        // Make button and listeners for it
        ButtonUtil.makeButton(this, 'Login/Sign up', width/2, height/2+175);
        this.input.on('gameobjectover', (pointer, button) => {
                    ButtonUtil.setButtonFrame(button, 1);
        });
        this.input.on('gameobjectout', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 0);
        });
        this.input.on('gameobjectdown', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 2);
            const username = input.getChildByName('userField').value;
            const password = input.getChildByName('passField').value;

            if(username && password) {
                this.loginPlayer(username, password);
            } else {
                this.add.text(width/2, height/2+30, 'Both Fields Reqired', {
                    font: '16px Arial',
                    color: '#ff0000',
                    align: 'center'
                }).setOrigin(0.5);
            }
        });
    }

    /**
     * loginPlayer
     * 
     * attempt to log in to an existing account using the given username and password and registers a new account if it cant
     * 
     * called by: this.create()
     * 
     * calls: fetch({string|object|Request}, object), JSON.stringify(object), then(function), Error.constructor(string), this.registry.set({string|object}, *), this.scene.start(string), console.log(*)
     * @param {string} username 
     * @param {string} password 
     */
    loginPlayer(username, password) {
        fetch('./src/login.php' , {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({username, password})
        }).then((response) => {
            if(!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        }).then((data) => {
            if(data.error) {
                throw new Error(data.error);
            }

            if(data.action === 'login') {
                this.registry.set('playerStats', {
                    username: data.username,
                    password: data.password,
                    health: data.health,
                    damage: data.damage,
                    level: data.level,
                    credits: data.credits,
                    dark: data.dark,
                    fire: data.fire,
                    lightning: data.lightning
                });

                this.scene.start('MainMenu');
            } else if(data.action === 'register') {
                this.registry.set('playerStats', {
                    username: username,
                    password: password,
                    health: 3,
                    damage: 1,
                    level: 1,
                    credits: 0,
                    dark: 2,
                    fire: 2,
                    lightning: 2
                });

                this.scene.start('MainMenu');
            }
        }).catch((error) => {
            console.error(error);
        });
    }
}