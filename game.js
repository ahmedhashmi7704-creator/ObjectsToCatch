const config = {
    type: Phaser.AUTO,

    width: 800,
    height: 600,

    backgroundColor: "#87CEEB",

    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },

    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

const game = new Phaser.Game(config);

function preload()
{
     this.load.image("background", "assets/bg.jpg");
     this.load.image("basket", "assets/basket.png");
     this.load.image("apple", "assets/apple.png");
    this.load.audio("catch", "assets/pop.mp3");
    this.load.audio("bgmusic", "assets/bg.mp3");
     this.load.audio("gameover", "assets/gameover.mp3");
}

let basket;
let cursors;
let fallingObject;
let score = 0;
let scoreText;
let lives = 3;
let livesText;
let fallSpeed = 3;
let gameOverText;
let gameOverPanel;
let restartButton;
let gameOver =false;
let startText;
let playButton;
let gameStarted = false;
let countdownText;
let particles;
let music;
let gameOverSound;  
function create()
    {
         gameStarted = false;

         startText = this.add.text(
         this.scale.width / 2,
         this.scale.height / 2 - 100,
            "CATCH THE APPLE",
            {
                fontSize: "48px",
                fill: "#000"
            }
         );

         startText.setOrigin(0.5);


         playButton = this.add.text(
         this.scale.width / 2,
         this.scale.height / 2 + 20,
            "PLAY",
            {
                fontSize: "40px",
                fill: "#00aa00"
            }
         );

         playButton.setOrigin(0.5);

         playButton.setInteractive();


         playButton.on("pointerdown", () =>
         {
            startGame.call(this);
         });
    }

    function startGame()
    {
        const width = this.scale.width;
        const height = this.scale.height;
        const background = this.add.image(
        width / 2,
        height / 2,
        "background"
    );

        background.setDisplaySize(width, height);
        background.setDepth(-1);

        particles = this.add.particles(0, 0, "apple", {
        speed: { min: 50, max: 180 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.08, end: 0 },
        lifespan: 500,
        quantity: 0
        });
        score = 0;
        lives = 3;
        fallSpeed = 3;
        gameOver = false;

        gameStarted = false;

        startText.destroy();
        playButton.destroy();

       countdownText = this.add.text(
     width / 2,
     height / 2,
        "3",
        {
            fontSize: "80px",
            fill: "#000"
        }
        );  

        countdownText.setOrigin(0.5);
        basket = this.add.image(
        width / 2,
        height - 60,
      "basket"
        );

        basket.setScale(0.3);  


        let count = 3;

        this.time.addEvent({
        delay: 1000,
        repeat: 3,

        callback: () =>
        {
            count--;

        if(count > 0)
        {
            countdownText.setText(count);
        }
        else
        {
            countdownText.setText("GO!");

            this.time.delayedCall(500, () =>
            {
                countdownText.destroy();

                gameStarted = true;
            });
        }
        }
            });
        cursors = this.input.keyboard.createCursorKeys();

        spawnObject.call(this);

        scoreText = this.add.text(
            20,
            20,
            "Score: 0",
            {
                fontSize: "32px",
                fill: "#eeecec"
            }
        );

        livesText = this.add.text(
            20,
            60,
            "Lives: 3",
            {
                fontSize: "32px",
                fill: "#f70909"
            }
     );

        gameOverPanel = this.add.rectangle(
        width / 2,
        height / 2,
        500,
        300,
        0x000000,
        0.7
    );

        gameOverPanel.setVisible(false);


        gameOverText = this.add.text(
        width / 2,
        height / 2 - 50,
        "",
        {
            fontSize: "48px",
            fill: "#ffffff",
            align: "center"
        }
    );

    gameOverText.setOrigin(0.5);
    gameOverText.setVisible(false);


     restartButton = this.add.text(
     width / 2,
        height / 2 + 70,
        "HOME",
        {
            fontSize: "36px",
            fill: "#00ff00"
        }
    );

    restartButton.setOrigin(0.5);
    restartButton.setInteractive();
    restartButton.setVisible(false);


    restartButton.on("pointerdown", () =>
    {
         if (gameOverSound && gameOverSound.isPlaying)
         {
            gameOverSound.stop();
         }
     this.scene.restart();
    });
    
    if (!music || !music.isPlaying)
    {
        music = this.sound.add("bgmusic", {
        loop: true,
        volume: 0.4
     });
        music.play();
    }
}

function spawnObject()
{
    fallingObject = this.add.image(
        Phaser.Math.Between(200, 500 ),
        -30,
        "apple"
    );

    fallingObject.setScale(0.12);
     this.tweens.add({
        targets: fallingObject,
        angle: 360,
        duration: 1500,
        repeat: -1
    });
}

function update()
{
   if (!gameStarted||gameOver)
    {
        return;
    }
  const halfWidth = basket.width / 2;

    if (cursors.left.isDown && basket.x > halfWidth)
    {
        basket.x -= 5;
    }

    if (cursors.right.isDown && basket.x < this.scale.width - halfWidth)
    {
        basket.x += 5;  
    }
   
    fallingObject.y += fallSpeed;

   if (fallingObject.y > this.scale.height + 20)
    {
        fallingObject.destroy();
        lives--;
        livesText.setText("Lives: " + lives);

  if (lives <= 0)
    {   
        music.stop();
        gameOverSound = this.sound.add("gameover");
        gameOverSound.play();   
        gameOverPanel.setVisible(true);
        gameOverText.setText(
        "GAME OVER\nScore: " + score
         );
        gameOverText.setVisible(true);
        restartButton.setVisible(true);
        gameOver = true;
    }
    else
        {
            spawnObject.call(this);
        }
    }
    
    const distanceX = Math.abs(basket.x - fallingObject.x);
    const distanceY = Math.abs(basket.y - fallingObject.y);
   if (distanceX < 75 && distanceY < 30)
    {
        this.sound.play("catch", {
        volume: 0.8
        });
        particles.emitParticleAt(
        fallingObject.x,
        fallingObject.y,
        12
        );
        volume: 0.8
        fallingObject.destroy();    
        score++;
        scoreText.setText("Score: " + score);
        const plusOne = this.add.text(
        fallingObject.x,
        fallingObject.y,
        "+1",
        {
        fontSize: "28px",
        color: "#00aa00",
        fontStyle: "bold"
        }
    );

        plusOne.setOrigin(0.5);
        this.tweens.add({
        targets: plusOne,
        y: plusOne.y - 50,
        alpha: 0,
        duration: 700,
        onComplete: () =>
        {
            plusOne.destroy();
        }   
        });
        fallSpeed = Math.min(fallSpeed + 0.2, 12);
        spawnObject.call(this);
    }
    basket.y = this.scale.height - 60;
}