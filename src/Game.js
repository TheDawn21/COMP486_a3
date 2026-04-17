import HealthBar from "./healthBar.js";

export default class MainGame extends Phaser.Scene {
    constructor() {
        super('MainGame');
        this.gameStateUpdating = false;
    }

    /**
     * create
     * 
     * run immediatly after scene is construced, displays the background and and makes the buttons   
     * 
     * called by: 
     * 
     * calls: this.time.delayedCall(number, function), this.cache.json.get(string), Math.floor(number), this.add.image(number, number, string), object.setScale(number), this.add.text(number, number, string), this.physics.add.staticGroup(),
     * this.makeTower(), this.makeGround(), this.physics.add.sprite(number, number, string, {string,number}), object.play(string), this.add.tileSprite(number, number, number, number, string), object.setOrigin(number, number), 
     * object.setVisible(boolean), object.setSize(number, number), this.input.on({Phaser.Types.Input.EventData|string}, function), this.player.once({Phaser.Animations.Events|string}, function), object.setPosition(number, number), 
     * this.drawAttack(pointer), .playReverse(string), this.physics.add.group(), this.loadLevel(number), this.physics.add.overlap(object, object, function, function, scene), this.physics.add.collider(object, object, function, function, scene)
     * this.hit(object, object), this.handleHill(object, object), this.enemyAttack(object, object), Object.body.setCircle(number), this.add.rectangle(number, number, number, number, string), Object.setRotation(number), Phaser.Math.DegToRad(number),
     * Phaser.Display.Align.In.Center(object, object), Pointer.leftButtonDown(), this.input.keyboard.on({Phaser.Types.Input.EventData|string}, function), this.drawSpellAttack(object, string), setInterval(function, number), clearInterval(intercalId),
     * this.time.addEvent({Phaser.Time.TimerEvent | Phaser.Types.Time.TimerEventConfig}), Group.getChildren(), Array.forEach(function), object.setVeolcityX(number), object.getData(string), object.destroy()
     * 
     * @param 
    */
    create() {
        // Flags for later logic
        this.gameStateUpdating = true; // Set true here so the game doesn't attempt to create the level multiple times when changing levels
        this.flag = 0 // 0 in game, -1 lost, 1 win 
        this.inputEnabled = false; // Disable input for a brief time to stop input from previous scenes
        this.time.delayedCall(100, () => {
            this.inputEnabled = true;
        });

        // getting data from other scenes
        this.enemyData = this.cache.json.get('enemyData').enemies;
        this.levelData = this.cache.json.get('levelData').levels;
        this.playerData = this.registry.get('playerData');

        this.scaling = Math.floor(this.playerData.level/3)*2; 

        // So player can replay last level if they want
        if(this.playerData.level > this.levelData.length) {
            this.playerData.level = this.levelData.length;
        }

        // Add full background 
        this.add.image(480, 270, 'bg1').setScale(3.6);
        this.add.image(480, 270, 'bg2').setScale(3.6);
        this.add.image(480, 270, 'bg3').setScale(3.6);
        this.add.image(480, 270, 'bg4').setScale(3.6);
        this.add.image(480, 270, 'bg5').setScale(3.6);
        
        // GUI
        this.add.image(16, 16, 'heart');
        this.lifeText = this.add.text(25, 10, ': ' + this.playerData.health);
        this.creditText = this.add.text(5, 45, 'Credits: ' + this.playerData.credits);
        
        // Make the tower
        this.tower = this.physics.add.staticGroup();
        this.makeTower();

        // Make the ground and hills
        this.ground = this.physics.add.staticGroup();
        this.hills = this.physics.add.staticGroup();
        this.makeGround();

        // Make the player
        this.player = this.physics.add.sprite(170, 298, 'mage', 'image1').setScale(2.5);
        this.player.currentHealth = this.playerData.health;
        // for element attacks
        this.player.CastTimer1 = null;
        this.player.CastTimer2 = null;
        this.player.CastTimer3 = null;
        this.player.cooldown1 = 3000;
        this.player.cooldown2 = 5000;
        this.player.cooldown3 = 3000;
        this.player.play('playerIdle');

        // The players attack
        this.attackLine = this.add.tileSprite(0, 0, 0, 16, 'attack').setOrigin(0, 0.5).setVisible(false);
        this.hitmarker = this.physics.add.sprite(0, 0, null).setSize(10, 10).setVisible(false);
        this.hitmarker.body.setCircle(5);
        this.player.attack = 0;     

        // Show what attack is active
        this.activeAttack = this.add.rectangle(32, 90, 40, 40, '0x75706f');
        this.icon0 = this.add.image(100, 50, 'attack').setScale(0.75);
        this.icon1 = this.add.image(100, 100, 'attack1', 7).setScale(0.5).setVisible(false);
        this.icon2 = this.add.image(100, 150, 'attack2', 10).setScale(0.5).setVisible(false);
        this.icon3 = this.add.image(100, 200, 'attack3', 1).setScale(0.45).setRotation(Phaser.Math.DegToRad(-45)).setVisible(false);
        const icons = [this.icon0, this.icon1, this.icon2, this.icon3];

        Phaser.Display.Align.In.Center(this.icon0, this.activeAttack);
        
        this.input.keyboard.on('keydown-M', () => {
            icons[this.player.attack].setVisible(false);
            this.player.attack++;
            this.player.attack %= 4;
            icons[this.player.attack].setVisible(true);
            Phaser.Display.Align.In.Center(icons[this.player.attack], this.activeAttack);
        });

        // Listeners for the players attack
        this.input.on('pointerdown', (pointer) => {
            if(!this.inputEnabled) {return;} // Ignore input on scene creation
            this.isPointerDown = true;

            if(pointer.leftButtonDown()) {
                this.player.play('playerAttack');
                this.player.once('animationcomplete-playerAttack', () => {
                    if(!this.isPointerDown) {return;}
                    this.player.attacking = true;

                    switch(this.player.attack) {
                        case 0: // beam attack
                            this.attackLine.setVisible(true);
                            this.hitmarker.setPosition(pointer.x-5, pointer.y+3);
                            this.drawAttack(pointer); // Draw when button is pressed and animation finishes but mouse hasnt moved   
                            break;
                        
                        case 1: 
                            this.drawSpellAttack(pointer, 'attack1');
                            this.CastTimer1 = setInterval(() => {this.drawSpellAttack(pointer, 'attack1');}, this.player.cooldown1); //Dark-Bolt.png
                            break;

                        case 2: 
                            this.drawSpellAttack(pointer, 'attack2');
                            this.CastTimer2 = setInterval(() => {this.drawSpellAttack(pointer, 'attack2');}, this.player.cooldown2); //Fire-bomb.png
                            break;

                        case 3: 
                            this.drawSpellAttack(pointer, 'attack3');
                            this.CastTimer3 = setInterval(() => {this.drawSpellAttack(pointer, 'attack3');}, this.player.cooldown3); //Lightning.png
                            break;
                    }
                });
            }
        });

        this.input.on('pointermove', (pointer) => {
            if(!this.isPointerDown || !pointer.leftButtonDown()) {return;}

            if(this.player.attacking) {
                switch(this.player.attack) {
                    case 0:
                        this.drawAttack(pointer); // Draw and update when button is pressed and mouse is moved
                        this.hitmarker.setPosition(pointer.x-5, pointer.y+3);
                        break;
                }
                
            }        
        });

        this.input.on('pointerup', () => {
            if(!this.inputEnabled) {return;} // Ignore input on scene creation
            this.isPointerDown = false;
            this.player.attacking = false;
            this.attackLine.setSize(0, 0);
            this.hitmarker.setPosition(0, 0);
            
            switch(this.player.attack) {
                case 1:
                    clearInterval(this.CastTimer1);
                    break;

                case 2:
                    clearInterval(this.CastTimer2);
                    break;

                case 3:
                    clearInterval(this.CastTimer3); 
                    break;
            }
            this.player.playReverse('playerAttack');
            this.player.once('animationcomplete-playerAttack', () => {
                if(!this.isPointerDown) {
                    this.player.play('playerIdle');
                }
            });
        });

        this.input.on('pointerout', () => {
            this.isPointerDown = false;
            this.player.attacking = false;
            this.attackLine.setSize(0, 0);
            this.hitmarker.setPosition(0, 0);
            
            this.player.playReverse('playerAttack');
            this.player.once('animationcomplete-playerAttack', () => {
                this.player.play('playerIdle'); 
            });
        });

        // Physics group for the enemies to be stored in
        this.enemies = this.physics.add.group();

        // Loading the enemies including when and where they spawn
        this.levelToLoad = this.registry.get('playLevel') || this.playerData.level;
        if(this.levelToLoad === 16) {
            this.startEndlessMode();
        } else {
            this.loadLevel(this.levelToLoad);
        }
        this.add.text(5, 30, 'Level: ' + this.levelToLoad);
        
    
        // Collision and overlap detection so the enemies interact with the players attack, the ground and attack the tower
        this.physics.add.overlap(this.hitmarker, this.enemies, this.hit, null, this);
        this.physics.add.collider(this.enemies, this.ground);
        this.physics.add.collider(this.hills, this.enemies, this.handleHill, null, this);
        this.physics.add.collider(this.enemies, this.tower, this.enemyAttack, null, this);

        // Tutorial pop up on level 1
        if(this.playerData.level === 1) {
            this.tutorialImage = this.add.image(480, 270, 'tutorialImage').setVisible(false);
            this.tutorialText = this.add.text(480, 350, 'Press and hold the left mouse button to use your attacks').setVisible(false).setOrigin(0.5, 0.5);
            this.tutorialText2 = this.add.text(480, 380, 'Press M to cycle through your attacks, some enemies are more resistant to different attacks').setVisible(false).setOrigin(0.5, 0.5);

            this.tutorialTimer = this.time.addEvent({
                delay: 50,
                callback: () => {
                    let shouldPause = false;
                    this.enemies.getChildren().forEach((enemy) => {
                        if(enemy.x < 450) { shouldPause = true }
                    });

                    if(shouldPause) {
                        this.enemies.getChildren().forEach((enemy) => {
                            if(enemy.x < 450) {enemy.setVelocityX(0) }
                        });

                        this.tutorialImage.setVisible(true);
                        this.tutorialText.setVisible(true);
                        this.tutorialText2.setVisible(true);

                        this.time.delayedCall(15000, () => {
                            this.tutorialImage.setVisible(false);
                            this.tutorialText.setVisible(false);
                            this.tutorialText2.setVisible(false);

                            this.enemies.getChildren().forEach((enemy) => {
                                enemy.setVelocityX(this.enemyData[enemy.getData('type')].speed);
                            });
                            this.tutorialTimer.destroy(); // Only pause and show once 
                        });
                    }
                },
                loop: true
            });
        }
        this.gameStateUpdating = false; // Releasing the flag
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
     * drawAttack
     * 
     * when the player pressed the attack button and the attack animation finished calculate the length and rotation or the line
     * 
     * called by: Game.create()
     * 
     * calls: Math.sqrt(number), Phaser.Math.Angle.Between(number, number, number, number), object.setPosition(number, number), object.setSize(number, number), object.setRotation(number)
     * 
     * @param {Phaser.Input.Pointer} pointer - object holding the mouse data
     */
    drawAttack(pointer) {
        let dx = pointer.x - (this.player.x+27);
        let dy = pointer.y - (this.player.y-3);
        let dist = Math.sqrt(dx * dx + dy * dy);
        let angle = Phaser.Math.Angle.Between((this.player.x+27), (this.player.y-3), pointer.x, pointer.y);
        
        this.attackLine.setPosition((this.player.x+27), (this.player.y-3));
        this.attackLine.setSize(dist, 16);
        this.attackLine.setRotation(angle);

        this.attackLine.alphaBottomLeft = 0;
        this.attackLine.alphaBottomright = 1;
    }

    /**
     * drawSpellAttack
     * 
     * handle calculation and object creation for projectile type attacks
     * 
     * called by: this.create()
     * 
     * calls: Phaser.Math.Angle.Between(number, number, number, number), Phaser.Math.DegToRad(number), this.physics.add.sprite(number, number, string), object.setRotation(number), 
     * object.setOrigin(number, number), object.play(string), object.setPosition(number, number), object.on({Phaser.Animations.Events|string})
     * 
     * @param {object} pointer - object holding information about the cursor
     * @param {string} attackAnim - string describing the attack animation to be used
     */
    drawSpellAttack(pointer, attackAnim) {
        const fixedPointerX = pointer.x;
        const fixedPointerY = pointer.y
        // Angle between end of staff and the cursor
        let angle = Phaser.Math.Angle.Between((this.player.x+27), (this.player.y-3), fixedPointerX, fixedPointerY);
        // Rotate due to sprite being vertical by default
        angle -= Phaser.Math.DegToRad(90);
        let attack;

        switch(attackAnim) {
            case 'attack1': //dark
                // Create sprite, rotate it and set the origin so the bottom is aligned with the cursor
                attack = this.add.sprite(fixedPointerX, fixedPointerY, attackAnim).setRotation(angle).setOrigin(0.5, .85);
        
                attack.play(attackAnim);
                // For collision
                attack.on('animationupdate', (anim, frame) => {
                    if(frame.index === 6) {
                        this.hitmarker.setPosition(fixedPointerX, fixedPointerY).body.setCircle(5);
                        this.time.delayedCall(100, () => {this.hitmarker.setPosition(0, 0);});
                    }
                });
                break;

            case 'attack2': //fire
                // Create sprite, rotate it and set the origin so the bottom is aligned with the cursor
                const baseOffsetX = -5;
                const baseOffsetY = -13;
                
                // Standard rotation matrix
                const rotatedX = baseOffsetX*Math.cos(angle) - baseOffsetY*Math.sin(angle);
                const rotatedY = baseOffsetX*Math.sin(angle) + baseOffsetY*Math.cos(angle);

                attack = this.add.sprite(fixedPointerX + rotatedX, fixedPointerY + rotatedY, attackAnim).setRotation(angle);
                
                attack.play(attackAnim);
                // For collision
                attack.on('animationupdate', (anim, frame) => {
                    if(frame.index === 8) {
                        this.hitmarker.setPosition(fixedPointerX + rotatedX, fixedPointerY + rotatedY).body.setCircle(20, 1, 1);
                        this.time.delayedCall(100, () => {this.hitmarker.setPosition(0, 0).body.setCircle(5, 11, 11);});
                    }
                });
                break;

            case 'attack3': //light
                // Create sprite, rotate it and set the origin so the bottom is aligned with the cursor
                attack = this.add.sprite(fixedPointerX , fixedPointerY, attackAnim).setRotation(angle).setOrigin(0.5, 1);
            
                attack.play(attackAnim);
                // For collision
                attack.on('animationupdate', (anim, frame) => {
                    if(frame.index === 5) {
                        this.hitmarker.setPosition(fixedPointerX, fixedPointerY).body.setCircle(5);
                        this.time.delayedCall(100, () => {this.hitmarker.setPosition(0, 0);});
                    }
                });
                break;    
        }
        
        attack.on('animationcomplete', () => {
            attack.destroy();
            this.hitmarker.setPosition(0, 0);
        });
    }

    /**
     * loadLevel
     * 
     * load enemy spawn positions and spawn times from json object
     * 
     * called by: this.create()
     * 
     * calls: Array.find(function), object.remove(), this.time.addEvent({Phaser.Time.TimerEvent | Phaser.Types.Time.TimerEventConfig}), this.checkSpawn()
     * 
     * @param {number} levelNum - number of the level to be loaded
     */
    loadLevel(levelNum) {
        // Find the level in the object that is the same as the level to be loaded
        const level = this.levelData.find(level => level.level === levelNum);
        this.enemiesToSpawn = level.enemySpawns;
        
        this.timeElapsed = 0;

        // If previous timer exists remove it
        if(this.spawnTimer) {
            this.spawnTimer.remove();
        }
        // Call checkSpawn on loop 
        this.spawnTimer = this.time.addEvent({
            delay: 100,
            callback: this.checkSpawn,
            callbackScope: this,
            loop: true
        });
    }

    /**
     * checkSpawn
     * 
     * check which enemies need to be spawned at the time
     * 
     * called by: this.loadLevel(number)
     * 
     * calls: Array.filter(function), this.spawnEnemy(object), object.remove()
     * 
     * @param
     */
    checkSpawn() {
        
        this.enemiesToSpawn = this.enemiesToSpawn.filter(spawn => {
            if(this.timeElapsed >= spawn.spawnTime){
                this.spawnEnemy(spawn);
                return false;
            }
            return true;
        });

        if(this.enemiesToSpawn.length === 0 && this.spawnTimer){
            this.spawnTimer.remove(); // If there are no enemies left to spawn and the timer exists, remove it
        }
    }

    /**
     * spawnEnemy
     * 
     * takes an enemy object to be spawned and spawns it where it is designated and sets data to be used later
     * 
     * called by: this.checkSpawn(object), this.spawnRandomEnemy(object)
     * 
     * calls: this.group.create(number, number, string, {string|number}), object.play(string), object.setScale(number), objectt.setData({string|object}, *), object.body.setVelocityX(number), object.body.setCircle(number), object.body.setOffset(number, number),
     * HealthBar.constructor(scene, number, number, number, number, number, string), object.body.setVelocityY(number), object.on({Phaser.Animations.Events|string}, function), object.playReverse(string), object.once({Phaser.Animations.Events|string}, function), 
     * object.setPosition(number, number), this.startHellBeastAttack(object), object.body.setFriction(number), object.addRangedAttackLogic(object, object)
     * 
     * @param {object} enemy - object containing the enemy type, coordinates, rate of attack and spawn time
     */
    spawnEnemy(enemy){
        const enemyData = this.enemyData[enemy.type];
        switch(enemy.type){
            case 'demon':
                let demon = this.enemies.create(enemy.x, enemy.y, 'demonIdle', 0).play('demonIdle').setScale(0.5)
                .setData('type', 'demon')
                .setData('damage', enemyData.damage)
                .setData('attackRate', enemyData.attackRate);

                demon.body.setVelocityX(enemyData.speed);
                demon.body.setCircle(70);
                demon.body.setOffset(10,20);

                demon.maxHealth = enemyData.health + this.scaling;
                demon.currentHealth = enemyData.health + this.scaling;
                demon.healthBar = new HealthBar(this, enemy.x, enemy.y-20, 50, 5, demon.maxHealth);
                break;

            case 'flamingSkull':
                let flamingSkull = this.enemies.create(enemy.x, enemy.y, 'flamingSkull', 0).play('flamingSkull').setScale(0.25)
                .setData('type', 'flamingSkull')
                .setData('damage', enemyData.damage)
                .setData('attackRate', enemyData.attackRate);

                flamingSkull.body.setVelocityX(enemyData.speed).setVelocityY(0);
                flamingSkull.body.allowGravity = false;
                flamingSkull.body.setCircle(50);
                flamingSkull.body.setOffset(0,20);

                flamingSkull.maxHealth = enemyData.health + this.scaling;
                flamingSkull.currentHealth = enemyData.health + this.scaling;
                flamingSkull.healthBar = new HealthBar(this, enemy.x, enemy.y-20, 50, 5, flamingSkull.maxHealth);
                break;

            case 'ghost':
                let ghost = this.enemies.create(enemy.x, enemy.y, 'ghostSpawn', 0).play('ghostSpawn')
                .setData('type', 'ghost')
                .setData('damage', enemyData.damage)
                .setData('attackRate', enemyData.attackRate);

                ghost.body.enable = false;
                ghost.body.setVelocityY(0);
                ghost.body.allowGravity = false;
                ghost.body.setCircle(20);
                ghost.body.setOffset(10, 20);

                ghost.on('animationcomplete-ghostSpawn', () => {
                    ghost.body.enable = true;
                    ghost.play('ghostIdle');
                    ghost.body.setVelocityX(enemyData.speed);

                    ghost.maxHealth = enemyData.health + this.scaling;
                    ghost.currentHealth = enemyData.health + this.scaling;
                    ghost.healthBar = new HealthBar(this, enemy.x, enemy.y-20, 50, 5, ghost.maxHealth);
                });
                break;

            case 'hellBeast':
                // y = 434 for standard ground or 420 for hill
                let hellBeast = this.enemies.create(enemy.x, enemy.y, 'hellBeastSpawn', 0).playReverse('hellBeastSpawn')
                .setData('type', 'hellBeast')
                .setData('damage', enemyData.damage)
                .setData('attackRate', enemyData.attackRate);
                hellBeast.body.enable = false;

                hellBeast.once('animationcomplete-hellBeastSpawn', () => {
                    hellBeast.body.enable = true;
                    hellBeast.setPosition(enemy.x,enemy.y+48);
                    //hellBeast.body.setOffset(0,-50);
                    hellBeast.body.setCircle(20).setOffset(7, 27);
                    hellBeast.play('hellBeastIdle');

                    hellBeast.maxHealth = enemyData.health + this.scaling;
                    hellBeast.currentHealth = enemyData.health + this.scaling;
                    hellBeast.healthBar = new HealthBar(this, enemy.x, enemy.y-20, 50, 5, hellBeast.maxHealth);
                    
                    this.startHellBeastAttack(hellBeast);
                });
                break;
            
            case 'hellHound':
                let hellHound = this.enemies.create(enemy.x, enemy.y, 'hellHoundRun', 0).play('hellHoundRun')
                .setData('type', 'hellHound')
                .setData('damage', enemyData.damage)
                .setData('attackRate', enemyData.attackRate);

                hellHound.body.setVelocityX(enemyData.speed);
                hellHound.body.setCircle(20);
                hellHound.body.setOffset(20,-5);
                hellHound.body.setFriction(0.1);

                hellHound.maxHealth = enemyData.health + this.scaling;
                hellHound.currentHealth = enemyData.health + this.scaling;
                hellHound.healthBar = new HealthBar(this, enemy.x, enemy.y-20, 50, 5, hellHound.maxHealth);
                break;
            
            case 'nightmare':
                let nightmare = this.enemies.create(enemy.x, enemy.y, 'nightmareRun', 0).play('nightmareRun').setScale(0.75)
                .setData('type', 'nightmare')
                .setData('damage', enemyData.damage)
                .setData('attackRate', enemyData.attackRate);

                nightmare.setVelocityX(enemyData.speed);
                nightmare.body.setCircle(50);
                nightmare.body.setOffset(20, 5);

                nightmare.maxHealth = enemyData.health + this.scaling;
                nightmare.currentHealth = enemyData.health + this.scaling;
                nightmare.healthBar = new HealthBar(this, enemy.x, enemy.y-20, 50, 5, nightmare.maxHealth);
                break;

            case 'boss1':
                let boss1 = this.enemies.create(enemy.x, enemy.y, 'boss1', 0).play('boss1').setScale(1.30).setFlipX(true)
                .setData('type', 'boss1')
                .setData('damage', enemyData.damage)
                .setData('attackRate', enemyData.attackRate);

                boss1.setVelocityX(enemyData.speed);
                boss1.body.setCircle(50);
                boss1.body.setOffset(-5,10);

                boss1.maxHealth = enemyData.health + this.scaling;
                boss1.currentHealth = enemyData.health + this.scaling;
                boss1.healthBar = new HealthBar(this, enemy.x, enemy.y, 100, 5, boss1.maxHealth);
                this.addRangedAttackLogic(boss1, enemyData);
                break;
                
            case 'boss2':
                let boss2 = this.enemies.create(enemy.x, enemy.y, 'boss2', 0).play('boss2').setScale(1.30).setFlipX(true)
                .setData('type', 'boss2')
                .setData('damage', enemyData.damage)
                .setData('attackRate', enemyData.attackRate);

                boss2.setVelocityX(enemyData.speed);
                boss2.body.setCircle(50);
                boss2.body.setOffset(10,10);

                boss2.maxHealth = enemyData.health + this.scaling;
                boss2.currentHealth = enemyData.health + this.scaling;
                boss2.healthBar = new HealthBar(this, enemy.x, enemy.y, 100, 5, boss2.maxHealth);
                this.addRangedAttackLogic(boss2, enemyData);
                break;
                
            case 'boss3':
                let boss3 = this.enemies.create(enemy.x, enemy.y, 'boss3', 0).play('boss3').setScale(1.30).setFlipX(true)
                .setData('type', 'boss3')
                .setData('damage', enemyData.damage)
                .setData('attackRate', enemyData.attackRate);

                boss3.setVelocityX(enemyData.speed);
                boss3.body.setCircle(50);
                boss3.body.setOffset(-5,10);

                boss3.maxHealth = enemyData.health + this.scaling;
                boss3.currentHealth = enemyData.health + this.scaling;
                boss3.healthBar = new HealthBar(this, enemy.x, enemy.y, 100, 5, boss3.maxHealth);
                this.addRangedAttackLogic(boss3, enemyData);
                break;
        }
    }

    /**
     * addRangedAttackLogic
     * 
     * ranged attack logic for boss phases
     * 
     * called by: this.spawnEnemy(object)
     * 
     * calls: this.time.addEvent({Phaser.Time.TimerEvent | Phaser.Types.Time.TimerEventConfig}), Object.setVelocityX(number), Phaser.Math.Vector2(number, number), 
     * Math.floor(number), Math.random(), Object.getData(string), Group.create(number, number, string, {string|number}), Object.play(string), 
     * Object.setData({string|object}, *), Object.setVelocityY(number), Object.setScale(number), Object.setSize(number, number), Object.body.setCircle(number),
     * Object.body.setOffset(number, number), HealthBar.constructor(scene, number, number, number, number, number), HealthBar.setVisible(boolean),
     * Object.setRotation(number), Phaser.Math.DegToRad(number),
     * 
     * @param {object} boss - the boss object
     * @param {object} data - the json data of the boss object
     */
    addRangedAttackLogic(boss, data) {
        this.time.addEvent({
            delay: data.attackRate,
            callback: () => {
                if(boss.active && boss.x <= 800) {
                    if(boss.active && boss.x <= 450){
                        boss.setVelocityX(0);
                    }
                    
                    // Define x and y offsets for each arm in different phases
                    let ur2 = new Phaser.Math.Vector2(+35, -35);
                    let dl2 = new Phaser.Math.Vector2(-45, +15);

                    let ul3 = new Phaser.Math.Vector2(-37, -40);
                    let dl3 = new Phaser.Math.Vector2(-32, -2);
                    let dr3 = new Phaser.Math.Vector2(+37, -2);

                    let arms2 = [ur2, dl2];
                    let arms3 = [ur2, ul3, dl3, dr3];
                    
                    let attack = Math.floor(Math.random() * 2); // Pick what type of attack to make
                    switch(attack) { 
                        case 0:
                            let bullet;
                            switch(boss.getData('type')) {
                                case 'boss1':
                                    // Simple attack from middle of sprite
                                    bullet = this.enemies.create(boss.x, boss.y, "bossAttack1" , 0).play('bossAttack1')
                                    .setData('type', 'bossAttack1')
                                    .setData('damage', data.damage);
                                    break;

                                case 'boss2':
                                    // Pick from the two arms at random and use the offsets
                                    let arm = Math.floor(Math.random() * 2);
                                    bullet = this.enemies.create(boss.x + arms2[arm].x, boss.y + arms2[arm].y, "bossAttack1" , 0).play('bossAttack1')
                                    .setData('type', 'bossAttack1')
                                    .setData('damage', data.damage);
                                    break;

                                case 'boss3':
                                    // Pick from the four arms at random and use the offsets
                                    let arm2 = Math.floor(Math.random() * 4);
                                    bullet = this.enemies.create(boss.x + arms3[arm2].x, boss.y + arms3[arm2].y, "bossAttack1" , 0).play('bossAttack1')
                                    .setData('type', 'bossAttack1')
                                    .setData('damage', data.damage);
                                    break;
                            }
                            
                            bullet.setVelocityX(this.enemyData['bossAttack1'].speed);
                            bullet.setVelocityY(0);
                            bullet.allowGravity = false;
                            bullet.setScale(2);
                            bullet.setSize(5, 5);
                            bullet.body.setCircle(4);
                            bullet.body.setOffset(2,2);

                            bullet.maxHealth = this.enemyData['bossAttack1'].health;
                            bullet.currentHealth = this.enemyData['bossAttack1'].health;
                            bullet.healthBar = new HealthBar(this, boss.x, boss.y, 100, 5, bullet.maxHealth);
                            bullet.healthBar.setVisible(false);
                            console.log(bullet.healthBar)
                            break;

                        case 1:
                            let ball =null;
                            switch(boss.getData('type')) {
                                case 'boss1':
                                    // Simple attack from middle of sprite
                                    ball = this.enemies.create(boss.x, boss.y, "bossAttack2" , 0).play('bossAttack2')
                                    .setData('type', 'bossAttack2')
                                    .setData('damage', data.damage)
                                    .setRotation(Phaser.Math.DegToRad(90));
                                    break;

                                case 'boss2':
                                    // Pick from the two arms at random and use the offsets
                                    let arm = Math.floor(Math.random() * 2);
                                    ball = this.enemies.create(boss.x + arms2[arm].x, boss.y + arms2[arm].y, "bossAttack2" , 0).play('bossAttack2')
                                    .setData('type', 'bossAttack2')
                                    .setData('damage', data.damage)
                                    .setRotation(Phaser.Math.DegToRad(90));
                                    break;

                                case 'boss3':
                                    // Pick from the four arms at random and use the offsets
                                    let arm2 = Math.floor(Math.random() * 4);
                                    ball = this.enemies.create(boss.x + arms3[arm2].x, boss.y + arms3[arm2].y, "bossAttack2" , 0).play('bossAttack2')
                                    .setData('type', 'bossAttack2')
                                    .setData('damage', data.damage)
                                    .setRotation(Phaser.Math.DegToRad(90));
                                    break;
                            } 

                            ball.setVelocityX(this.enemyData['bossAttack2'].speed);
                            ball.allowGravity = false;
                            ball.body.setCircle(10);
                            ball.body.setOffset(0,5);

                            ball.maxHealth = this.enemyData['bossAttack2'].health;
                            console.log(this.enemyData['bossAttack2'].health)
                            ball.currentHealth = this.enemyData['bossAttack2'].health;
                            ball.healthBar = new HealthBar(this, boss.x, boss.y, 100, 5, ball.maxHealth);
                            ball.healthBar.setVisible(false);
                            console.log(ball.healthBar)
                            break;
                    }
                }
            },
            callbackScope: this,
            loop: true
        });
    }

    /**
     * startHellBeastAttack
     * 
     * starts a loop for hellBeast enemies to attack as they will not make contact themselves with the tower
     * 
     * called by this.spawnEnemy(object)
     * 
     * calls: this.time.addEvent({Phaser.Time.TimerEvent | Phaser.Types.Time.TimerEventConfig}), object.getData(string), object.play(string), object.once({Phaser.Animations.Events|string}, function), group.create(number, number, string, {string|number}),
     * object.setData({string|object}, *), object.body.setVelocityX(number), object.body.setCircle(number), HealthBar.constructor(scene, number, number, number, number, string), HealthBar.setVisible(boolean)
     * 
     * @param {object} hellBeast - object containing the hellBeast type, coordinates, rate of attack and spawn time
     */
    startHellBeastAttack(hellBeast) {
        hellBeast.attackTimer = this.time.addEvent({
            delay: hellBeast.getData('attackRate'),
            callback: () => {
                if(hellBeast.active) {
                    hellBeast.play('hellBeastAttack');
                    hellBeast.once('animationcomplete-hellBeastAttack', () => {
                        let fireball = this.enemies.create(hellBeast.x-20, hellBeast.y+7, 'fireBall', 0).play('fireBall')
                        .setData('type', 'fireball')
                        .setData('damage', this.enemyData['fireball'].damage);
                        fireball.body.setVelocityX(this.enemyData['fireball'].speed).setCircle(5).allowGravity = false;

                        fireball.maxHealth = this.enemyData['fireball'].health;
                        fireball.currentHealth = this.enemyData['fireball'].health;
                        fireball.healthBar = new HealthBar(this, hellBeast.x-20, hellBeast.y-13, 50, 5, fireball.maxHealth);
                        fireball.healthBar.setVisible(false);
                        
                        hellBeast.play('hellBeastIdle');
                    });
                }
            },
            callbackScope: this,
            loop: true
        });
    }

    /**
     * hit
     * 
     * function to deal with the players attack hitting an enemy
     * 
     * called by: this.create()
     * 
     * calls: HealthBar.destroy(), object.remove(), object.play(string, boolean), object.setOrigin(number, number), object.once({Phaser.Animations.Events|string}, function), object.destroy(), HealthBar.updateHealth(number), this.showDamageNumber(object, number), object.getData(string), this.spawnEnemy(object),
     * Text.setText(string), 
     *  
     * @param {object} hitmarker - object holding the object for players attack, unneeded in this implemntation
     * @param {object} enemy - object holding the enemy hit including when it was damaged last, current health and health bar
     */
    hit(hitmarker, enemy) {
        const currentTime = this.time.now;
        const cooldown = 500;

        // If the enemy hasn't been hit before, add a flag for when they are hit
        if(!enemy.lastHitTime) {
            enemy.lastHitTime = 0;
        }

        // Only damage the enemy once every cooldown amount of seconds 
        if(currentTime - enemy.lastHitTime >= cooldown) {
            enemy.lastHitTime = currentTime;
            let dmg;
            switch(this.player.attack) {
                case 0:
                    dmg = (this.playerData.damage * this.enemyData[enemy.getData('type')].normalResist);
                    enemy.currentHealth -= dmg;
                    this.showDamageNumber(enemy, dmg);
                    break;

                case 1:
                    dmg = (this.playerData.dark * this.enemyData[enemy.getData('type')].darkResist);
                    enemy.currentHealth -= dmg;
                    this.showDamageNumber(enemy, dmg);
                    break;

                case 2:
                    dmg = (this.playerData.fire * this.enemyData[enemy.getData('type')].fireResist)
                    enemy.currentHealth -= dmg;
                    this.showDamageNumber(enemy, dmg);
                    break;

                case 3:
                    dmg = (this.playerData.lightning * this.enemyData[enemy.getData('type')].lightningResist)
                    enemy.currentHealth -= dmg;
                    this.showDamageNumber(enemy, dmg);
                    break;
            }
            
            // If the damage is lethal to the enemy then play the kill animation and destroy the object and its health bar
            if(enemy.currentHealth <= 0.0) {
                if(enemy.getData('type') === 'boss1') {
                    this.spawnEnemy({type: 'boss2', x: enemy.x, y: enemy.y});
                } else if(enemy.getData('type') === 'boss2') {
                    this.spawnEnemy({type: 'boss3', x: enemy.x, y: enemy.y});
                }

                enemy.healthBar.destroy();
                if(enemy.attackTimer) {
                    enemy.attackTimer.remove(); // Bug fix, hellBeasts were respawning and unkillable due to race condition
                }
                enemy.play('kill', true).setOrigin(0.5,0.5).body.enable = false;
                enemy.once('animationcomplete-kill', () =>{
                    this.playerData.credits += this.enemyData[enemy.getData('type')].worth; // worth of fireball is 0 so to not allow exploit
                    this.creditText.setText('Credits: ' + this.playerData.credits);
                    enemy.destroy();
                });
            } else {
                // If the damage is non-lethal then update the enemy's health bar
                enemy.healthBar.updateHealth(enemy.currentHealth);
            }
        }
    }

    /**
     * showDamageNumber
     * 
     * show damage done to enemies 
     * 
     * called by: this.hit(object, object)
     * 
     * calls: this.add.text(number, number, string), Number.toFixed(number), this.tweens.add(Phaser.Types.Tweens.TweenBuilderConfig), Object.destroy()
     * 
     * @param {object} enemy - the enemy being damaged
     * @param {number} dmg - the amount of damage dealt
     * 
     * @returns
     */
    showDamageNumber(enemy, dmg) {
        const damageText = this.add.text(enemy.x, enemy.y -50, "-" + dmg.toFixed(2), {
            font: '16px Ariel',
            fill: '#ff0000',
            stroke: '#000000',
            strokeThickness: 2,
            align: 'center'
        });

        this.tweens.add({
            targets: damageText,
            y: damageText.y -30,
            alpha: 0,
            duration: 1000,
            ease: 'Linear',
            onComplete: () => {damageText.destroy();}
        });
    }

    /**
     * handleHill
     * 
     * helper function so that enemies can climb the hills when they collide with them
     * 
     * called by: this.create()
     * 
     * calls: object.getData(string), object.setVelocityX(number), object.setVelocityY(number), object.setImmovable(boolean)
     * 
     * @param {object} hill 
     * @param {object} enemy 
     */
    handleHill(hill, enemy) {
        if(enemy.getData('type') !== 'hellBeast') {
            enemy.setVelocityX(this.enemyData[enemy.getData('type')].speed).setVelocityY(-3);
            hill.setImmovable(true);
        }
    }

    /**
     * enemyAttack
     * 
     * logic for how each enemy attacks when they collide with the tower
     * 
     * called by: this.create()
     * 
     * calls: object.getData(string), object.setData({string|object}, *), object.play(string), object.setPosition(number, number), object.setOffset(number, number), this.time.delayedCall(number, function, scene), 
     * object.once({Phaser.Animations.Events|string}, function), object.body.setVelocityX(number), object.setText(string), object.setScale(number), object.body.setCircle(number), number.body.setOffset(number, number),
     * HealthBar.destroy(), object.destroy(), object.stop(),
     * 
     * @param {object} enemy - object holding the enemy that collided with the tower
     * @param {object} tower - object holding all pieces of the tower, unneeded in this implementation
     * 
     * @returns 
     */
    enemyAttack(enemy, tower) {
        if(enemy.getData('isAttacking')) {return;}

        enemy.setData('isAttacking', true);
        switch(enemy.getData('type')){
            case 'demon':
            enemy.play('demonIdle').setPosition(206, 470).setOffset(10,20);
            
            this.time.delayedCall(enemy.getData('attackRate'), () => {
                if(enemy.active) {
                    enemy.play('demonAttack').setPosition(181,465).body.setOffset(100,55);
                    
                    enemy.once('animationcomplete-demonAttack', () => {
                        enemy.body.setVelocityX(-1);
                        this.player.currentHealth -= enemy.getData('damage');
                        this.lifeText.setText(': ' + this.player.currentHealth);
                        enemy.setData('isAttacking', false);  
                    });
                }
            }, this);
            
            break;
            
            case 'flamingSkull':
                enemy.play('explosion2').setScale(1).body.setCircle(15).setOffset(0,0).allowGravity = false;

                this.player.currentHealth -= enemy.getData('damage');
                this.lifeText.setText(': ' + this.player.currentHealth);

                enemy.once('animationcomplete-explosion2', () => {
                    enemy.setData('isAttacking', false);
                    enemy.healthBar.destroy();
                    enemy.destroy();
                }); 
                break;
            
            case 'ghost':
                enemy.play('ghostIdle');
                this.time.delayedCall(enemy.getData('attackRate'), () => {
                    if(enemy.active) {
                    enemy.play('ghostAttack');
                    enemy.once('animationcomplete-ghostAttack', () => {
                        this.player.currentHealth -= enemy.getData('damage'); 
                        this.lifeText.setText(': ' + this.player.currentHealth);
                        enemy.setData('isAttacking', false);
                        enemy.play('ghostIdle').body.setVelocityX(-1);
                    });
                    }
                }, this);
                break;
            
            case 'fireball':
                enemy.play('explosion2');

                this.player.currentHealth -= enemy.getData('damage'); 
                this.lifeText.setText(': ' + this.player.currentHealth);

                enemy.once('animationcomplete-explosion2', () => {
                    enemy.setData('isAttacking', false);
                    enemy.destroy();
                }); 
                break;
            
            case 'hellHound':
                enemy.stop();
                this.time.delayedCall(enemy.getData('attackRate'), () => {
                    if(enemy.active) {
                        enemy.play('hellHoundJump').body.setCircle(20).setOffset(19, 10);
                        enemy.once('animationcomplete-hellHoundJump', () =>{
                            this.player.currentHealth -= enemy.getData('damage'); 
                            this.lifeText.setText(': ' + this.player.currentHealth);
                            enemy.setData('isAttacking', false);
                        });
                    }
                }, this);
                
                
                break;
            
            case 'nightmare':
                enemy.play('explosion1').setScale(2.5).body.setCircle(15).setOffset(0,0).allowGravity = false;
                
                this.player.currentHealth -= enemy.getData('damage'); 
                this.lifeText.setText(': ' + this.player.currentHealth);

                enemy.once('animationcomplete-explosion1', () => {
                    enemy.setData('isAttacking', false);
                    enemy.healthBar.destroy();
                    enemy.destroy();
                }); 
                break;

            case 'bossAttack1':
                enemy.play('explosion1');

                this.player.currentHealth -= enemy.getData('damage');
                this.lifeText.setText(': ' + this.player.currentHealth);

                enemy.once('animationcomplete-explosion1', () => {
                    enemy.setData('isAttacking', false);
                    enemy.destroy();
                }); 
                break;
            
            case 'bossAttack2':
                enemy.play('explosion1');

                this.player.currentHealth -= enemy.getData('damage');
                this.lifeText.setText(': ' + this.player.currentHealth);

                enemy.once('animationcomplete-explosion1', () => {
                    enemy.setData('isAttacking', false);
                    enemy.destroy();
                }); 
                break;
        }
    }

    /**
     * update
     * 
     * called by phaser every frame
     * 
     * called by:
     * 
     * calls: group.getChildren(), Array.ForEach(function), HealthBar.setPosition(number, number, number), object.getData(string). object.body.setGravity(number)
     * 
     * @param {number} time - the current time (from API document)
     * @param {number} delta - time in ms since last frame (from API document)
     */
    update(time, delta) {
        // Move the attackLine tile position so it looks like the line is animated
        if(this.attackLine){
            this.attackLine.tilePositionX -= 2;
        }
        // Loop through all enemies and move their health bars with them and apply gravity (needed because hills set a upward y velocity) 
        this.enemies.getChildren().forEach(enemy => {
            if(enemy.healthBar) {
                let temp = enemy.getData('type');
                if(temp === 'boss1' || temp === 'boss2' || temp === 'boss3') {
                    enemy.healthBar.setPosition(enemy.x, enemy.y, 65);
                } else {
                    enemy.healthBar.setPosition(enemy.x, enemy.y);
                }
            }

            if(enemy.getData('type') === 'flamingSkull' || enemy.getData('type') === 'ghost' || enemy.getData('type') === 'bossAttack1' || enemy.getData('type') === 'bossAttack2'){
                enemy.body.setGravityY(0);
            }else {
                enemy.body.setGravityY(20);
            }
            
        });

        this.timeElapsed += delta;

        // If there are no more enemies to spawn and all current enemies are killed then set flag to game won
        if(this.enemiesToSpawn.length === 0 && this.enemies.getLength() === 0 && this.levelToLoad < 16) {
            this.flag = 1;
        }

        // If the players/towers health is depleated then set flag to game lost
        if(this.player.currentHealth <= 0){
            this.flag = -1
        }

        // Only check to update the game state if its not already being checked as to avoid race conditions 
        if(!this.gameStateUpdating) {this.gameState();}
    }

    /**
     * gameState
     * 
     * helper function to deal with updating the game state when the game is lost or won
     * 
     * called by: this.update(number, number)
     * 
     * calls: this.add.text(number, number, string, Phaser.Types.GameObjects.Text.TextStyle), object.setOrigin(number, number), group.getChildren(), Array.forEach(function), object.setVelocity(number), object.play(string, boolean),
     * object.setScale(number), object.once({Phaser.Animations.Events|string}, function), object.destroy(), this.physics.pause(), this.input.off({Phaser.Types.Input.EventData|string}),
     * this.input.keyboard.on({Phaser.Types.Input.EventData|string}, function), this.updateAccount(), this.time.addEvent({Phaser.Time.TimerEvent | Phaser.Types.Time.TimerEventConfig}), this.scene.restart(), Math.ceil(number), 
     * object.setText(string), this.scene.start(string)
     * 
     * @param 
     */
    gameState() {
        this.gameStateUpdating = true;
        switch(this.flag) {
            // If level is lost
            case -1:
                this.flag = null;
                this.add.text(
                    this.game.config.width/2,
                    this.game.config.height/2,
                    'Level Failed',
                    {
                        font: '32px Arial',
                        color: '#ed1005',
                        align: 'center'
                    }
                ).setOrigin(0.5, 0.5);
                // Disable the enemy without destroying them to make it look like the player won
                this.enemies.getChildren().forEach(enemy => {
                    enemy.setVelocity(0);
                    enemy.body.enable = false;
                });
                // Kill the player then disable player listeners to avoid errors
                this.player.play('kill', true).setScale(4);
                this.player.once('animationcomplete-kill', () => {
                    this.player.destroy();
                    this.physics.pause();
                    this.input.off('pointerdown');
                    this.input.off('pointermove');
                    this.input.off('pointerup');
                    this.input.off('pointerout');
                    // display restart text and listen for keyboard response
                    this.add.text(
                        this.game.config.width/2,
                        this.game.config.height/2+30,
                        'Press R to retry level',
                        {
                            font: '16px Arial',
                            color: '#ed1005',
                            align: 'center'
                        }
                    ).setOrigin(0.5, 0.5);
                    this.input.keyboard.on('keydown-R', () => {this.scene.restart()}, this);

                    this.add.text(
                        this.game.config.width/2,
                        this.game.config.height/2+60,
                        'or press U to go to upgrade menu',
                        {
                        font: '16px Arial',
                        color: '#ed1005',
                        align: 'center'
                    }).setOrigin(0.5, 0.5);

                    this.input.keyboard.on('keydown-U', () => {
                        this.registry.set('playLevel', null);
                        this.scene.start('UpgradeMenu'), this});
                });
                break;

            // If level is won
            case 1:
                this.flag = null;
                this.add.text(
                    this.game.config.width/2,
                    this.game.config.height/2,
                    'Level Cleared!',
                    {
                        font: '32px Arial',
                        color: '#ffffff',
                        align: 'center'
                    }
                ).setOrigin(0.5, 0.5);
                // Increment player level in their account
                if(!this.registry.get('playLevel') && this.playerData.level < 16) {
                    this.playerData.level++;
                }
                //this.updateAccount();

                // If there are more levels then start countdown then start new level
                if(this.playerData.level <= 15){
                    this.timer = this.time.addEvent({
                        delay: 10000, 
                        callback: () => {
                            if(this.levelToLoad !== this.playerData.level) {
                                this.levelToLoad++;
                                this.registry.set('playLevel', this.levelToLoad);
                                this.scene.restart()}}, 
                        callbackScope: this
                    });

                    let countdownText = this.add.text(
                        this.game.config.width/2,
                        this.game.config.height/2+30,
                        'next level in: 10',
                        {
                            font: '16px Arial',
                            color: '#ffffff',
                            align: 'center'
                        }).setOrigin(0.5, 0.5);
                    
                    this.time.addEvent({
                        delay: 1000,
                        repeat: 9, // for a total of 10 updates
                        callback: () => {
                            const remainingTime = Math.ceil(this.timer.getRemainingSeconds());
                            countdownText.setText('next level in: ' + remainingTime);
                        }
                    });

                    this.add.text(
                        this.game.config.width/2,
                        this.game.config.height/2+60,
                        'or press U to go to upgrade menu',
                        {
                        font: '16px Arial',
                        color: '#ffffff',
                        align: 'center'
                    }).setOrigin(0.5, 0.5);

                    this.input.keyboard.on('keydown-U', () => {
                        this.registry.set('playLevel', null);
                        this.scene.start('UpgradeMenu'), this
                    });
                   
                }else {
                    // Last level
                    this.add.text(
                        this.game.config.width/2,
                        this.game.config.height/2+30,
                        'end of levels',
                        {
                            font: '16px Arial',
                            color: '#ffffff',
                            align: 'center'
                    }).setOrigin(0.5, 0.5);

                    this.add.text(
                        this.game.config.width/2,
                        this.game.config.height/2+60,
                        'Press U to go to upgrade menu',
                        {
                        font: '16px Arial',
                        color: '#ffffff',
                        align: 'center'
                    }).setOrigin(0.5, 0.5);

                    this.input.keyboard.on('keydown-U', () => {
                        this.registry.set('playLevel', null);
                        this.scene.start('UpgradeMenu'), this
                    });
                    this.gameStateUpdating = true;
                }
                break;

            case 0:
                //do nothing
                this.gameStateUpdating = false;
                break;    
        }
    }

    /**
     * startEndlessMode
     * 
     * starts spawning enemies randomly
     * 
     * called by: this.create()
     * 
     * calls: TimerEvent.remove(), this.time.addEvent({Phaser.Time.TimerEvent | Phaser.Types.Time.TimerEventConfig}), this.spawnRandomEnemy()
     */
    startEndlessMode() {
        this.enemiesToSpawn = [];
        this.bossFlag = false;
        if(this.spawnTimer) {
            this.spawnTimer.remove();
        }

        this.spawnTimer = this.time.addEvent({
            delay: 1500,
            callback: this.spawnRandomEnemy,
            callbackScope: this,
            loop: true
        });
    }

    /**
     * spawnRandomEnemy
     * 
     * pick a random enemy type, determine its position and spawn it 
     * 
     * called by: this.startEndlessMode()
     * 
     * calls: Math.floor(number), Math.random(), clearInterval(intervalId), setInterval(function, number), this.spawnEnemy(Object)
     * 
     */
    spawnRandomEnemy() {
        const enemyTypes = ['demon', 'flamingSkull', 'ghost', 'hellBeast', 'hellHound', 'nightmare', 'boss1'];
        const randomType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
        
        let enemy;
        let randomX, randomY;
        
        if(randomType === 'boss1' && !this.bossFlag) {
            this.bossFlag = true;
            enemy = {
                type: randomType,
                x: 960,
                y: 440,
                spawnTime: this.time.now
            };
            if(this.bossCD) {clearInterval(this.bossCD);}
            this.bossCD = setInterval(() => {this.bossFlag = false}, 60000);
        } else if(randomType === 'hellBeast') {
            let flag = Math.floor(Math.random() * 2);
            if(flag) {
                enemy = {
                    type: randomType,
                    x: 620,
                    y: 420,
                    spawnTime: this.time.now
                };
            } else {
                randomX = Math.random() * (590 - 250) + 250;
                enemy = {
                    type: randomType,
                    x: randomX,
                    y: 434,
                    spawnTime: this.time.now
                };
            }
        } else if(randomType === 'flamingSkull' || randomType === 'ghost') {
            randomX = Math.random() * (960 - 350) + 350;
            randomY = Math.random() * (480 - 190) + 190;
            enemy = {
                type: randomType,
                x: randomX,
                y: randomY,
                spawnTime: this.time.now
            };
        } else {
            enemy = {
                type: randomType,
                x: 960,
                y: 500,
                spawnTime: this.time.now
            };
        }

        this.spawnEnemy(enemy);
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