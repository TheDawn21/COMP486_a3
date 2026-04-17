export default class HealthBar {
    /**
     * constructor 
     * 
     * makes a new health bar instance
     * 
     * called by: Game.spawnEnemy(object), Game.startHellBeastAttack(object)
     * 
     * calls: scene.add.container(number, number), scene.add.rectangle(number, number, number, number, number), object.setOrigin(number), object.add(object)
     * 
     * @param {Phaser.Scene} scene - context of the scene
     * @param {number} x - x coordinate of the enemy
     * @param {number} y - y coordinate of the enemy
     * @param {number} width - width of the health bar
     * @param {number} height - height of the health bar
     * @param {number} maxHealth - maximum health of the enemy
     */
    constructor(scene, x, y, width, height, maxHealth) {
        this.scene = scene;
        this.maxHealth = maxHealth;
        this.currentHealth = maxHealth;

        this.barContainer = scene.add.container(x, y);

        this.backgroundBar = scene.add.rectangle(0, 0, width, height, 0xff0000).setOrigin(0.5);
        this.barContainer.add(this.backgroundBar);

        this.foregroundBar = scene.add.rectangle(0, 0, width, height, 0x00ff00).setOrigin(0.5);
        this.barContainer.add(this.foregroundBar);
    }

    /**
     * updateHealth
     * 
     * update the health bar to reflect enemy's current health
     * 
     * called by: Game.hit(object, object)
     * 
     * calls: Phaser.Math.Clamp(number, number, number), object.setScale(number, number)
     * 
     * @param {number} newHealth - the new health value of the enemy
     */
    updateHealth(newHealth) {
        if(newHealth === 0) {
        }
        this.currentHealth = newHealth;

        const ration = Phaser.Math.Clamp(newHealth/this.maxHealth, 0, 1);
        this.foregroundBar.setScale(ration, 1);
    }

    /**
     * setPosition
     * 
     * update position of the health bar based on the enemy's position
     * 
     * called by: Game.update(number, number)
     * 
     * calls: object.setPosition(number, number)
     * 
     * @param {number} x - x coordinate of the enemy
     * @param {number} y - y coordinate of the enemy 
     * @param {number} offset - y offset of the bar
     */
    setPosition(x, y, offset = 20) {
        this.barContainer.setPosition(x, y - offset);
    }

    /**
     * destroy
     * 
     * destroy the health bar
     * 
     * called by: Game.hit(object, object), Game.enemyAttack(object, object)
     * 
     * calls: object.destroy()
     */
    destroy() {
        this.barContainer.destroy();
    }

    /**
     * setVisible
     * 
     * sets the visible property of the health bar
     * 
     * called by: Game.startHellBeastAttack(object)
     * 
     * calls: object.setVisible(boolean)
     * 
     * @param {boolean} bool - boolean describing if the health bar will be visible (only currently used for the fireball attack of hell beast enemies)
     */
    setVisible(bool) {
        this.barContainer.setVisible(bool);
    }
}