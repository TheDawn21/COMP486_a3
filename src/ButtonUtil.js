export default class ButtonUtil {
    /**
     * makeButton
     * 
     * creates a button at the given x, y coordinates with the given text 
     * 
     * called by: CreditMenu.create(), LoginMenu.create(), MainMenu.create(), PlayerGuideMenu.create(), UpgradeMenu.create()
     * 
     * calls: scene.add.image(number, number, string, {string|number}), Object.setInteractive(), scene.add.text(int, int, string, object) 
     * Phaser.Display.Align.In.Center(Phaser.GameObjects.GameObject, Phaser.GameObjects.GameObject)
     * 
     * @param {Phaser.Scene} scene
     * @param {string} name - the text to be displayed on the button
     * @param {number} x - x coordinate of the button
     * @param {number} y - y coordinate of the button
     * @param {number} [textSize = 30] - (Optional) font size of text in the button
     * 
     * @returns {Phaser.GameObject.Image} - The created button
    */
    static makeButton(scene, name, x, y, textSize = 30) {
        const button = scene.add.image(x, y, 'button', 0).setInteractive();
        button.name = name;
        const text = scene.add.text(x - 150, y - 20, name, {font: `${textSize}px`});
        Phaser.Display.Align.In.Center(text, button);
        return button;
    }

    /**
     * setButtonFrame
     * 
     * change the texture of the input button to the input frame
     * 
     * called by: creditMenu.create(), LoginMenu.create(), MainMenu.create(), PlayerGuideMenu.create() 
     * 
     * calls: scene.textures.getFrame((string|number), (string|number))
     * 
     * @param {object} button - button object to be changed
     * @param {(string|number)} frame - frame to change the button to
    */
    static setButtonFrame(button, frame) {
        button.frame = button.scene.textures.getFrame('button', frame);
    }
}