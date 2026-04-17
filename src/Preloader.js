export default class Preloader extends Phaser.Scene {
    constructor() {
        super('Preloader');
    }

    /**
     * preload
     * 
     * load assets before the scenes are shown
     * 
     * called by:
     * 
     * calls; this.load.image(string, string), this.load.spritesheet(string, string, Phaser.Types.Loader.FileTypes.ImageFrameConfig), this.load.text(string, string), this.load.atlas(string, string, string), 
     * this.load.json(string, string), this.load.html(string, string)
     */
    preload(){
        this.load.image('bg1', './src/assets/parallax_mountain_pack/layers/parallax-mountain-bg.png'); //272x160
        this.load.image('bg2', './src/assets/parallax_mountain_pack/layers/parallax-mountain-montain-far.png');
        this.load.image('bg3', './src/assets/parallax_mountain_pack/layers/parallax-mountain-mountains.png');
        this.load.image('bg4', './src/assets/parallax_mountain_pack/layers/parallax-mountain-trees.png');
        this.load.image('bg5', './src/assets/parallax_mountain_pack/layers/parallax-mountain-foreground-trees.png');
        this.load.spritesheet('button', './src/assets/buttonSheet.png', {frameWidth: 300, frameHeight: 85});
        this.load.text('credits', './src/assets/credits.txt');
        this.load.text('playerGuide', './src/assets/playerGuide.txt');
        this.load.atlas('mage', './src/assets/mage.png', './src/assets/mageAtlas.json');
        this.load.atlas('death', './src/assets/gothicvania-cemetery-files/atlas/enemy-death.png', './src/assets/gothicvania-cemetery-files/atlas/enemy-death_atlas.json');
        this.load.atlas('ground', './src/assets/gothicvania-cemetery-files/atlas/ground.png', './src/assets/gothicvania-cemetery-files/atlas/ground_atlas.json');
        this.load.atlas('towerPieces', './src/assets/gothicvania patreon collection/Old-dark-Castle-tileset-Files/tower_pieces.png', './src/assets/gothicvania patreon collection/Old-dark-Castle-tileset-Files/tower_pieces_atlas.json');
        this.load.image('attack', './src/assets/lightning2.png');
        this.load.spritesheet('demonIdle', './src/assets/gothicvania patreon collection/demon-Files/PNG/demon-idle.png', {frameWidth: 160, frameHeight: 144});
        this.load.spritesheet('demonAttack', './src/assets/gothicvania patreon collection/demon-Files/PNG/demon-attack.png', {frameWidth: 240, frameHeight: 192});
        this.load.spritesheet('flamingSkull', './src/assets/gothicvania patreon collection/Fire-Skull-Files/PNG/fire-skull.png', {frameWidth: 96, frameHeight: 112});
        this.load.spritesheet('ghostSpawn', './src/assets/gothicvania patreon collection/Ghost-Files/PNG/ghost-appears.png', {frameWidth: 64, frameHeight: 48});
        this.load.spritesheet('ghostIdle', './src/assets/gothicvania patreon collection/Ghost-Files/PNG/ghost-idle.png', {frameWidth: 64, frameHeight: 80});
        this.load.spritesheet('ghostAttack', './src/assets/gothicvania patreon collection/Ghost-Files/PNG/ghost-shriek.png', {frameWidth: 64, frameHeight: 80});
        this.load.spritesheet('hellBeastSpawn', './src/assets/gothicvania patreon collection/Hell-Beast-Files/PNG/without-stroke/hell-beast-burn.png', {frameWidth: 74, frameHeight: 160});
        this.load.spritesheet('hellBeastIdle', './src/assets/gothicvania patreon collection/Hell-Beast-Files/PNG/without-stroke/hell-beast-idle.png', {frameWidth: 55, frameHeight: 67});
        this.load.spritesheet('hellBeastAttack', './src/assets/gothicvania patreon collection/Hell-Beast-Files/PNG/without-stroke/hell-beast-breath.png', {frameWidth: 64, frameHeight: 64});
        this.load.spritesheet('fireBall', './src/assets/gothicvania patreon collection/Hell-Beast-Files/PNG/fire-ball.png', {frameWidth: 19, frameHeight: 16});
        this.load.spritesheet('hellHoundRun', './src/assets/gothicvania patreon collection/Hell-Hound-Files/PNG/hell-hound-run.png', {frameWidth: 67, frameHeight: 32});
        this.load.spritesheet('hellHoundJump', './src/assets/gothicvania patreon collection/Hell-Hound-Files/PNG/hell-hound-jump.png', {frameWidth: 65, frameHeight: 48});
        this.load.spritesheet('nightmareRun', './src/assets/gothicvania patreon collection/Nightmare-Files/PNG/nightmare-galloping.png', {frameWidth: 144, frameHeight: 96});
        this.load.json("enemyData", "./src/enemies.json");
        this.load.json("levelData", "./src/levels.json");
        this.load.spritesheet('explosion1', './src/assets/explosion1.png', {frameWidth: 31, frameHeight: 31});
        this.load.spritesheet('explosion2', './src/assets/explosion2.png', {frameWidth: 31, frameHeight: 31});
        this.load.image('heart', './src/assets/heart.png');
        this.load.html('userform', './src/userform.html');
        this.load.spritesheet('attack1', './src/assets/Magic Pack 9 files/spritesheets/Dark-Bolt.png', {frameWidth: 64, frameHeight: 88});
        this.load.spritesheet('attack2', './src/assets/Magic Pack 9 files/spritesheets/Fire-bomb.png', {frameWidth: 64, frameHeight: 64});
        this.load.spritesheet('attack3', './src/assets/Magic Pack 9 files/spritesheets/Lightning.png', {frameWidth: 64, frameHeight: 128});
        this.load.image('tutorialImage', './src/assets/mouse.png');
        this.load.spritesheet('boss1', './src/assets/spritesheets/mage-1-85x94.png', {frameWidth: 85, frameHeight: 94});
        this.load.spritesheet('boss2', './src/assets/spritesheets/mage-2-122x110.png', {frameWidth: 122, frameHeight: 110});
        this.load.spritesheet('boss3', './src/assets/spritesheets/mage-3-87x110.png', {frameWidth: 87, frameHeight: 110});
        this.load.spritesheet('bossAttack1', './src/assets/spritesheets/mage-bullet-13x13.png', {frameWidth: 13, frameHeight: 13});
        this.load.spritesheet('bossAttack2', './src/assets/spritesheets/flameball-32x32.png', {frameWidth: 32, frameHeight: 32});
    }

    /**
     * create
     * 
     * create animations for the preloaded textures and starts the login menu
     * 
     * called by:
     * 
     * calls: this.anims.create(Phaser.Types.Animations.Animation), this.anims.generateFrameNames(string, Phaser.Types.Animations.GenerateFrameNames), this.anims.generateFrameNumbers(string),
     * Array.push(object), this.scene.start(string)
     */
    create() {
        this.anims.create({
            key: 'kill',
            frames: 'death',
            frameRate: 10
        });

        // For Player
        this.anims.create({
            key: 'playerIdle',
            frames: this.anims.generateFrameNames('mage', {prefix: 'image', start: 1, end: 4}),
            frameRate: 2,
            repeat: -1
        });

        this.anims.create({
            key: 'playerAttack',
            frames: this.anims.generateFrameNames('mage', {prefix: 'image', start: 14, end: 17}),
            frameRate: 10,
            repeat: 0
        });

        // For Enemies
        // Demon 
        this.anims.create({
            key: 'demonIdle',
            frames: this.anims.generateFrameNumbers('demonIdle'),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'demonAttack',
            frames: this.anims.generateFrameNumbers('demonAttack'),
            frameRate: 5,
            repeat: 0
        });

        // Flameing skull
        this.anims.create({
            key: 'flamingSkull',
            frames: this.anims.generateFrameNumbers('flamingSkull'),
            frameRate: 5,
            repeat: -1
        });

        // Ghost
        this.anims.create({
            key: 'ghostSpawn',
            frames: this.anims.generateFrameNumbers('ghostSpawn'),
            frameRate: 5,
            repeat: 0
        });

        this.anims.create({
            key: 'ghostIdle',
            frames: this.anims.generateFrameNumbers('ghostIdle'),
            frameRate: 5,
            repeat: -1
        });

        //extend the last frames of the ghostAttack animation
        let frames = this.anims.generateFrameNumbers('ghostAttack');
        for(let i = 0; i < 3; i++){
            frames.push({key: 'ghostAttack', frame: 2});
            frames.push({key: 'ghostAttack', frame: 3});
        }

        this.anims.create({
            key: 'ghostAttack',
            frames: frames,
            frameRate: 5,
            repeat: 0
        });

        // Hell Beast
        this.anims.create({
            key: 'hellBeastSpawn',
            frames: this.anims.generateFrameNumbers('hellBeastSpawn'),
            frameRate: 5,
            repeat: 0
        });

        this.anims.create({
            key: 'hellBeastIdle',
            frames: this.anims.generateFrameNumbers('hellBeastIdle'),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'hellBeastAttack',
            frames: this.anims.generateFrameNumbers('hellBeastAttack'),
            frameRate: 5,
            repeat: 0
        });

        this.anims.create({
            key: 'fireBall',
            frames: this.anims.generateFrameNumbers('fireBall'),
            frameRate: 5,
            repeat: 0
        });

        // Hell Hound
        this.anims.create({
            key: 'hellHoundRun',
            frames: this.anims.generateFrameNumbers('hellHoundRun'),
            frameRate: 5,
            repeat: -1
        });
        
        this.anims.create({
            key: 'hellHoundJump',
            frames: this.anims.generateFrameNumbers('hellHoundJump'),
            frameRate: 5,
            repeat: 0
        });

        // Nightmare
        this.anims.create({
            key: 'nightmareRun',
            frames: this.anims.generateFrameNumbers('nightmareRun'),
            frameRate: 5,
            repeat: -1
        });

        this.anims.create({
            key: 'explosion1',
            frames: this.anims.generateFrameNumbers('explosion1'),
            frameRate: 5,
            repeat: 0
        });

        this.anims.create({
            key: 'explosion2',
            frames: this.anims.generateFrameNumbers('explosion2'),
            frameRate: 5,
            repeat: 0
        });

        this.anims.create({
            key: 'attack1',
            frames: this.anims.generateFrameNumbers('attack1'),
            frameRate: 20,
            repeat: 0
        });

        this.anims.create({
            key: 'attack2',
            frames: this.anims.generateFrameNumbers('attack2'),
            frameRate: 20,
            repeat: 0
        });

        this.anims.create({
            key: 'attack3',
            frames: this.anims.generateFrameNumbers('attack3'),
            frameRate: 20,
            repeat: 0
        });

        this.anims.create({
            key: 'boss1',
            frames: this.anims.generateFrameNumbers('boss1'),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create({
            key: 'boss2',
            frames: this.anims.generateFrameNumbers('boss2'),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create({
            key: 'boss3',
            frames: this.anims.generateFrameNumbers('boss3'),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create({
            key: 'bossAttack1',
            frames: this.anims.generateFrameNumbers('bossAttack1'),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create({
            key: 'bossAttack2',
            frames: this.anims.generateFrameNumbers('bossAttack2'),
            frameRate: 10,
            repeat: -1
        });

        this.scene.start('MainMenu');
    }
}