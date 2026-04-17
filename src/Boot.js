export default class Boot extends Phaser.Scene {
    /* default constructor */
    constructor() {
        super('Boot');
    }

    /**
     * create
     * 
     * run immediatly after scene is construced 
     * 
     * called by: 
     * 
     * calls: this.scene.start(string)
     * @param 
    */
    create(){
        this.scene.start('Preloader');
    }
}