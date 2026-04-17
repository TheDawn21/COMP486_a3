import ButtonUtil from "./ButtonUtil.js";

export default class UpgradeMenu extends Phaser.Scene {
    constructor() {
        super("UpgradeMenu");
    }

    /**
     * create
     * 
     * display the tower, ground and background for something to look at then display the players stats and allow them to upgrade their stats if they can afford them
     * 
     * called by:
     * 
     * calls: this.registry.get(string), this.add.image(number, number, string), this.physics.add.staticGroup(), this.makeTower(), this.makeGround(), 
     * this.physics.add.sprite(number, number, string, {number|string}), Object.setScale(number), Object.play(string), this.add.text(number, number, string, Phaser.Types.GameObjects.Text.TextStyle),
     * Object.setOrigin(number, number), Array.forEach(function), String.charAt(number), Char.toUpperCase(), String.slice(number), this.calculateUpgradeCost(string),
     * ButtonUtil.makeButton(scene, string, number, number, number), this.input.on({Phaser.Types.Input.EventData|string}, function), ButtonUtil.setButtonFrame(object, number)
     * this.registry.set({string|object}, *), this.updateAccount(), this.scene.start(string), Text.setText(string), this.time.delayedCall(number, function),
     * Object.destroy(), this.add.graphics(), Graphics.fillStyle(number, number), Graphics.fillRect(number, number, number, number),
     * 
     */
    create() {
        this.playerData = this.registry.get('playerData');

        // Add full background 
        this.add.image(480, 270, 'bg1').setScale(3.6);
        this.add.image(480, 270, 'bg2').setScale(3.6);
        this.add.image(480, 270, 'bg3').setScale(3.6);
        this.add.image(480, 270, 'bg4').setScale(3.6);
        this.add.image(480, 270, 'bg5').setScale(3.6);

        // Make the tower
        this.tower = this.physics.add.staticGroup();
        this.makeTower();

        // Make the ground and hills
        this.ground = this.physics.add.staticGroup();
        this.hills = this.physics.add.staticGroup();
        this.makeGround();

        // Player
        this.player = this.physics.add.sprite(170, 298, 'mage', 'image1').setScale(2.5);
        this.player.play('playerIdle');


        this.add.text(480, 50, "Stats", {font: '32px Ariel', fill: '#000000'}).setOrigin(0.5, 0.5);
        let creditText = this.add.text(480, 80, "Credits: " + this.playerData['credits'], {font: '24px Ariel', fill: '#000000'}).setOrigin(0.5, 0.5);

        let box = this.add.graphics();
        box.fillStyle(0x8d98a8, 0.25);
        box.fillRect(290, 140, 350, 250);
        const displayStatKeys = ['health', 'damage', 'dark', 'fire', 'lightning'];
        const startX = 300;
        const startY = 150;
        const buttonOffsetX = 480;
        const rowSpacing = 50;

        displayStatKeys.forEach((statKey, index) => {
            const statY = startY + (index * rowSpacing);

            const statText = this.add.text(startX, statY, `${statKey.charAt(0).toUpperCase() + statKey.slice(1)}: ${this.playerData[statKey]}`,
                {font: '16px Ariel', fill: '#000000'}    
            );

            const upgradeCost = this.calculateUpgradeCost(statKey);
            const costText = this.add.text(buttonOffsetX + 80, statY, `Cost: ${upgradeCost}`, {font: '16px Arial', fill: '#ff0000'});

            const upgradeButton = ButtonUtil.makeButton(this, 'Upgrade', buttonOffsetX, statY+10, 14).setScale(0.25);
            upgradeButton.statKey = statKey;
            upgradeButton.cost = upgradeCost;
            upgradeButton.statText = statText;
            upgradeButton.costText = costText;
        });

        // Level select if the current level is to difficult 
        let box1 = this.add.graphics();
        box1.fillStyle(0x000000, 0.75);
        box1.fillRect(464, 424, 32, 32);

        this.add.text(480, 410, "Level").setOrigin(0.5, 0.5);
        let text = this.add.text(480, 440, this.playerData.level).setOrigin(0.5, 0.5);
        this.playLevel = this.playerData.level;

        ButtonUtil.makeButton(this, '-', 400, 440).setScale(0.25);
        ButtonUtil.makeButton(this, '+', 560, 440).setScale(0.25);
        
        ButtonUtil.makeButton(this, 'Play', 480, 500);

        this.input.on('gameobjectover', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 1);
        });
        this.input.on('gameobjectout', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 0);
        });
        this.input.on('gameobjectdown', (pointer, button) => {
            ButtonUtil.setButtonFrame(button, 2);
            if(button.name === 'Play') {
                if(this.playLevel !== this.playerData.level) {
                    this.registry.set('playLevel', this.playLevel);
                }
                this.registry.set('playerData', this.playerData);
                //this.updateAccount();
                this.scene.start('MainGame');
            }
            if(button.name === '+' && this.playLevel < this.playerData.level) {
                this.playLevel++;
                text.setText(this.playLevel);
            }
            if(button.name === '-' && this.playLevel > 1) {
                this.playLevel--;
                text.setText(this.playLevel);
            }

            if(button.name === 'Upgrade' && button.statKey){
                if(this.playerData['credits'] >= button.cost) {
                    this.playerData['credits'] -= button.cost;
                    this.playerData[button.statKey]++;

                    creditText.setText("Credits: " + this.playerData['credits']);
                    button.statText.setText(`${button.statKey.charAt(0).toUpperCase() + button.statKey.slice(1)}: ${this.playerData[button.statKey]}`);

                    button.cost = this.calculateUpgradeCost(button.statKey);
                    button.costText.setText(`Cost: ${button.cost}`);
                } else {
                    let temp = this.add.text(480, 110, "Not Enough Credits", {font: '24px Ariel', fill: '#ff0000'}).setOrigin(0.5, 0.5);
                    this.time.delayedCall(3000, () => {temp.destroy();});
                }
            }
        });
    }

    /** 
     * makeTower
     * 
     * make all of the pieces of the tower, platform for the player and the wall behind the tower
     * 
     * called by: Game.create()
     * 
     * calls: this.staticGroup.createMultiple(Phaser.Types.GameObjects.Group.GroupCreateConfig), this.staticGroup.create(number, number, string, {string|number}), object.setFlipY(boolean), object.setCrop(number, number, number, number), object.setFlipX(boolean)
     * 
     * @param
     */
    makeTower() {
        // Wall behind tower
        this.tower.createMultiple({key: 'towerPieces', frame: 'platformedgeright1', repeat: 2, setXY: {x: 9, y: 446, stepX: 32}});
        this.tower.createMultiple({key: 'towerPieces', frame: 'largerock', repeat: 2, setXY: {x: 9, y: 500, stepX: 32}});
        // Main body of tower
        this.tower.createMultiple({key: 'towerPieces', frame: 'leftwall', repeat: 5, setXY: {x: 100, y: 500, stepY: -32}});
        this.tower.createMultiple({key: 'towerPieces', frame: 'middlewall', repeat: 5, setXY: {x: 129, y: 500, stepY: -32}});
        this.tower.createMultiple({key: 'towerPieces', frame: 'rightwall', repeat: 5, setXY: {x: 158, y: 500, stepY: -32}});
        // Door
        this.tower.create(129, 480, 'towerPieces', 'door');
        // Flair off the body of tower
        this.tower.create(49, 336, 'towerPieces', 'stairup1').setFlipY(true);
        this.tower.create(73, 344, 'towerPieces', 'stairup2').setFlipY(true);
        this.tower.create(185, 344, 'towerPieces', 'stairdown2').setFlipY(true);
        this.tower.create(209, 336, 'towerPieces', 'stairdown3').setFlipY(true);
        // Roof supports
        this.tower.createMultiple({key: 'towerPieces', frame: 'wallblock1', repeat: 6, setXY: {x:73, y:320, stepY: -16}});
        this.tower.createMultiple({key: 'towerPieces', frame: 'wallblock1', repeat: 6, setXY: {x:185, y:320, stepY: -16}});
        this.tower.create(89, 224, 'towerPieces', 'wallblock1');
        this.tower.create(169, 224, 'towerPieces', 'wallblock1');
        // Roof
        // Left side
        this.tower.create(26, 220, 'towerPieces', 'stairup1');
        this.tower.create(49, 212, 'towerPieces', 'stairup2');
        this.tower.create(81, 196, 'towerPieces', 'stairup2');
        this.tower.create(113, 201, 'towerPieces', 'stairup3').setCrop(0,0,32,63);
        //Right side
        this.tower.create(145, 201, 'towerPieces', 'stairdown1').setCrop(0,0,32,63);
        this.tower.create(177, 196, 'towerPieces', 'stairdown2');
        this.tower.create(206, 212, 'towerPieces', 'stairdown2');
        this.tower.create(230, 220, 'towerPieces', 'stairdown3');
        // Platform on top of tower
        this.tower.create(57, 320, 'towerPieces', 'platformsegment3');
        this.tower.create(89, 325, 'towerPieces', 'platformsegment2');
        this.tower.create(121, 325, 'towerPieces', 'platformsegment2');
        this.tower.create(153, 325, 'towerPieces', 'platformsegment2');
        this.tower.create(185, 325, 'towerPieces', 'platformsegment2');
        this.tower.create(201, 320, 'towerPieces', 'platformsegment3').setFlipX(true);
    }

    /** 
     * makeGround
     * 
     * make all of the pieces of the ground including the hills
     * 
     * called by: Game.create()
     * 
     * calls: this.staticGroup.createMultiple(Phaser.Types.GameObjects.Group.GroupCreateConfig), this.group.getChildren(), Array.forEach(function), object.body.setOffSet(number, number), this.staticGroup.create(number, number, string, {string|number}), 
     * this.physics.add.staticSprite(number, number, string), object.setVisible(boolean), object.setCircle(number), object.setImmovable(boolean), this.group.add(object)
     * 
     * @param
     */
    makeGround() {
        // Create most of the ground while leaving room for a small hill
        this.ground.createMultiple({key: 'ground', frame: 'flat', repeat: 13, skip:[10], setXY: {x: 32, y: 520, stepX: 64}});
        this.ground.getChildren().forEach(piece => {
            piece.body.setOffset(0, 15); // Move physics bodies down to line up with grass
        });
        // Add more elements to the ground so its not the same
        this.ground.create(656, 520, 'ground', 'slopedownl').body.setOffset(0, 60);
        this.ground.create(688, 520, 'ground', 'slopedownr').body.setOffset(0, 60);
        this.ground.create(912, 535, 'ground', 'slopedownr').body.setOffset(0, 60);
        this.ground.create(944, 510, 'ground', 'pillar').body.setOffset(0, 70);

        this.hill = this.physics.add.staticSprite(640, 515, null).setVisible(false);
        this.hill.setCircle(50);
        this.hill.setImmovable(true);
        this.hills.add(this.hill);
        this.hill = this.physics.add.staticSprite(900, 530, null).setVisible(false);
        this.hill.setCircle(20);
        this.hill.setImmovable(true);
        this.hills.add(this.hill);
        this.ground.getChildren().forEach(piece => {
            piece.setImmovable(true);
        });
    }

    /**
     * calculateUpgradeCost
     * 
     * calculate cost of upgrade stats
     * 
     * called by: this.create()
     * 
     * calls:
     * 
     * @param {string} stat - the name of the stat to be upgraded
     * 
     * @returns {number} Upgrade Cost (different formulas for different stats)
     */
    calculateUpgradeCost(stat) {
        switch(stat) {
            case 'health':
                return this.playerData[stat] * 10;

            case 'damage':
                return this.playerData[stat] * 10 + 90;

            case 'dark':
                return this.playerData[stat] * 10 + 30;

            case 'fire':
                return this.playerData[stat] * 10 + 30;

            case 'lightning':
                return this.playerData[stat] * 10 + 30;            
        }
        
    }

    /**
     * updateAccount
     * 
     * call php to update the account of the player if they close the page and come back
     * 
     * called by: this.gameState()
     * 
     * calls: fetch({string|object|Request}, object), JSON.stringify(object), then(function), Error.constructor(string), response.json(), console.error(*), console.log(*), catch(function)
     */
    updateAccount(){
        let temp = this.playerData;
        // Pass player data to updateAccount class and deal with errors if any occur
        fetch('./src/updateAccount.php' , {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(temp)
        }).then(response => {
            if(!response.ok) {
                throw new Error('status: ${response.status}');
            }
            return response.json();
        }).then(data => {
            if(data.error) {
                console.error('update fail: ', data.error);
            } else {
                console.log('update sucess');
            }
        }).catch(error => {
            console.error(error);
        });
    }
}