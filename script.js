const startButton = document.getElementById('startButton');
const startScreen = document.getElementById('startScreen');
const game = document.getElementById('game');
const speechBubble = document.getElementById('speechBubble');
const moneyEl = document.getElementById('money');
const levelEl = document.getElementById('level');
const awardsEl = document.getElementById('awards');

let money = 0, level = 1, awards = 0;

let scene, camera, renderer, playerMesh;
let customers = [];

startButton.onclick = () => {
    startScreen.classList.add('hidden');
    game.classList.remove('hidden');
    init3D();
    animate();
    document.getElementById('radio').play();
};

function init3D(){
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({antialias:true});
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('scene').appendChild(renderer.domElement);

    // اضاءة
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(10,20,10);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x404040));

    // الأرضية
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(100,100), new THREE.MeshStandardMaterial({color: 0xf5f5f5}));
    floor.rotation.x = -Math.PI/2;
    scene.add(floor);

    // اللاعب
    playerMesh = new THREE.Mesh(new THREE.BoxGeometry(1,2,1), new THREE.MeshStandardMaterial({color: 0x00ff00}));
    playerMesh.position.set(0,1,0);
    scene.add(playerMesh);

    // الزبائن
    for(let i=0;i<3;i++){
        const cust = new THREE.Mesh(new THREE.BoxGeometry(1,2,1), new THREE.MeshStandardMaterial({color: Math.random()*0xffffff}));
        cust.position.set(Math.random()*10-5,1,Math.random()*10-5);
        cust.userData = {target: new THREE.Vector3(Math.random()*10-5,1,Math.random()*10-5)};
        scene.add(cust);
        customers.push(cust);
    }

    camera.position.set(0,10,10);
    camera.lookAt(playerMesh.position);
}

// تحديث حركة الزبائن
function updateCustomers(){
    customers.forEach(cust=>{
        const dir = new THREE.Vector3().subVectors(cust.userData.target, cust.position);
        if(dir.length() < 0.1){
            cust.userData.target.set(Math.random()*10-5,1,Math.random()*10-5);
        } else {
            dir.normalize();
            cust.position.add(dir.multiplyScalar(0.05));
        }
    });
}

// تحريك اللاعب
document.addEventListener('keydown',(e)=>{
    let step = 0.2;
    if(e.key=="ArrowUp") playerMesh.position.z -= step;
    if(e.key=="ArrowDown") playerMesh.position.z += step;
    if(e.key=="ArrowLeft") playerMesh.position.x -= step;
    if(e.key=="ArrowRight") playerMesh.position.x += step;
});

function animate(){
    requestAnimationFrame(animate);
    updateCustomers();
    camera.position.lerp(new THREE.Vector3(playerMesh.position.x,10,playerMesh.position.z+10), 0.05);
    camera.lookAt(playerMesh.position);
    renderer.render(scene,camera);
}

// فقاعات الكلام
function showSpeech(text){
    speechBubble.textContent = text;
    speechBubble.style.display = "block";
    setTimeout(()=>{ speechBubble.style.display = "none"; }, 3000);
}

// البيع
function sell(item, price){
    money += price;
    moneyEl.textContent = money;
    showSpeech("بصحتك حبيبي وليلنا مرة جاية");
    document.getElementById('soundSale').play();
}