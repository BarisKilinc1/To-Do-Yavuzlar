const ekle = document.getElementById('Ekle');
const boyabuton = document.getElementById('BoyaButon'); 
const lego = document.getElementById('lego');
const duzen = document.getElementById('duzen');
const bul = document.getElementById('Bul');
const logoutBtn = document.getElementById('Cikis');
const loginBtn = document.getElementById('giris-yap-btn');
const registerBtn = document.getElementById('kayit-ol-btn');
const usernameInput = document.getElementById('kullanici-adi');
const passwordInput = document.getElementById('sifre');
const authMessage = document.getElementById('mesaj-alani');
const loginContainer = document.getElementById('giris-kapsayicisi');
const boardContainer = document.getElementById('todo-tahtasi');

const ses1 = new Audio("Dosyalar/Tak.mp3");
const ses2 = new Audio("Dosyalar/Çıkar.mp3");
const ses3 = new Audio("Dosyalar/Silme.mp3");

let startX, startY; 
let duzenleme = false;
let tutulanblok = null;
let boyama = false;
let Cop = null; 
let ustuste = false;

function girisKontrolEt() {
    let token = sessionStorage.getItem('lego_token');
    if (token) {
        loginContainer.style.display = 'none';
        boardContainer.style.display = 'block';
        todolariYukle();
    } else {
        loginContainer.style.display = 'flex';
        boardContainer.style.display = 'none';
    }
}

loginBtn.addEventListener('click', () => {
    let kullaniciAdi = usernameInput.value;
    let sifre = passwordInput.value;
    
    if (!kullaniciAdi || !sifre) {
        authMessage.innerText = "Please fill all fields!";
        authMessage.style.color = "red";
        return;
    }
    
    fetch("http://localhost:8080/api/v1/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: kullaniciAdi,
            password: sifre
        })
    })
    .then(res => res.json())
    .then(veri => {
        if (veri.token) {
            sessionStorage.setItem('lego_token', veri.token);
            usernameInput.value = "";
            passwordInput.value = "";
            authMessage.innerText = "";
            girisKontrolEt();
        } else if (veri.error) {
            authMessage.innerText = veri.error;
            authMessage.style.color = "red";
        } else {
            authMessage.innerText = "Login failed!";
            authMessage.style.color = "red";
        }
    })
    .catch(() => {
        authMessage.innerText = "Connection error!";
        authMessage.style.color = "red";
    });
});

registerBtn.addEventListener('click', () => {
    let kullaniciAdi = usernameInput.value;
    let sifre = passwordInput.value;
    
    if (!kullaniciAdi || !sifre) {
        authMessage.innerText = "Please fill all fields!";
        authMessage.style.color = "red";
        return;
    }
    
    fetch("http://localhost:8080/api/v1/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: kullaniciAdi,
            password: sifre
        })
    })
    .then(res => res.json())
    .then(veri => {
        if (veri.error) {
            authMessage.innerText = veri.error;
            authMessage.style.color = "red";
        } else {
            authMessage.innerText = "Registered successfully! You can login.";
            authMessage.style.color = "green";
            usernameInput.value = "";
            passwordInput.value = "";
        }
    })
    .catch(() => {
        authMessage.innerText = "Connection error!";
        authMessage.style.color = "red";
    });
});

logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('lego_token');
    lego.innerHTML = "";
    girisKontrolEt();
});

function todolariYukle() {
    lego.innerHTML = "";
    fetch("http://localhost:8080/api/v1/todos", {
        method: "GET",
        headers: {
            "Authorization": "Bearer " + sessionStorage.getItem("lego_token")
        }
    })
    .then(res => res.json())
    .then(liste => {
        if (liste && Array.isArray(liste)) {
            for (let i = 0; i < liste.length; i++) {
                let todo = liste[i];
                let yazi = todo.title;
                let x = "160px";
                let y = "160px";
                try {
                    let parsed = JSON.parse(todo.title);
                    yazi = parsed.yazi;
                    x = parsed.x;
                    y = parsed.y;
                } catch(err) {
                }
                blokOlustur(yazi, x, y, todo.completed, todo.id);
            }
        }
    });
}

ekle.addEventListener('click', () => {
    let gorev = prompt("Add Task");
    if (gorev) {
        let baslikObj = {
            yazi: gorev,
            x: "160px",
            y: "160px"
        };
        fetch("http://localhost:8080/api/v1/todos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + sessionStorage.getItem("lego_token")
            },
            body: JSON.stringify({
                title: JSON.stringify(baslikObj)
            })
        })
        .then(res => res.json())
        .then(veri => {
            blokOlustur(gorev, "160px", "160px", false, veri.id);
        });
    }
});

boyabuton.addEventListener('click', () => {
    if (!boyama) {
        boyama = true;
        document.documentElement.classList.add('boyama-aktif');
    } else {
        boyama = false;
        document.documentElement.classList.remove('boyama-aktif');
    }
});

duzen.addEventListener('click', () => {
    alert("Select the block to edit");
    duzenleme = true;
});

bul.addEventListener('click', () => {
    let aranan = prompt("Search for a block");
    let bulunan = blokBul(aranan);
    if (bulunan) {
        bulunan.style.border = "5px solid green";
        setTimeout(renksil, 3000, bulunan);
    } else {
        alert("No block");
    }
});

function renksil(blok) {
    blok.style.border = "1px solid rgb(160, 158, 158)";
}

function blokBul(yazi) {
    let arananblok = document.getElementById(yazi);
    return arananblok;
}

function blokOlustur(yazi, x, y, renk, id) {
    let yeniKutu = document.createElement('div');
    if (renk) {
        yeniKutu.className = 'yesilblok';
    } else {
        yeniKutu.className = 'blok';
    }
    yeniKutu.innerText = yazi;
    yeniKutu.id = yazi;
    yeniKutu.dataset.id = id;
    yeniKutu.style.left = x;
    yeniKutu.style.top = y;
    yeniKutu.addEventListener('mousedown', mouseDown);
    lego.append(yeniKutu);
}

function mouseDown(e) {
    if (duzenleme) {
        let yazi = prompt("Enter a new task");
        if (yazi) {
            let hedefblok = e.currentTarget;
            let dbId = hedefblok.dataset.id;
            let x = hedefblok.style.left;
            let y = hedefblok.style.top;
            let renk = hedefblok.classList.contains('yesilblok');
            let newTitle = JSON.stringify({ yazi: yazi, x: x, y: y });
            fetch('http://localhost:8080/api/v1/todos/' + dbId, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + sessionStorage.getItem('lego_token')
                },
                body: JSON.stringify({ title: newTitle, completed: renk })
            }).then(() => {
                hedefblok.innerText = yazi;
                hedefblok.id = yazi;
            });
        }
        duzenleme = false;
        return;
    }

    if (boyama) {
        let hedefblok = e.currentTarget;
        let dbId = hedefblok.dataset.id;
        let yazi = hedefblok.innerText;
        let x = hedefblok.style.left;
        let y = hedefblok.style.top;
        let yeniRenk = !hedefblok.classList.contains('yesilblok');
        let newTitle = JSON.stringify({ yazi: yazi, x: x, y: y });
        fetch('http://localhost:8080/api/v1/todos/' + dbId, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + sessionStorage.getItem('lego_token')
            },
            body: JSON.stringify({ title: newTitle, completed: yeniRenk })
        }).then(() => {
            hedefblok.classList.toggle("yesilblok");
        });
        return;
    }

    tutulanblok = e.currentTarget;
    ses1.play();

    Cop = document.createElement('div');
    Cop.className = 'cöp';
    document.body.appendChild(Cop);

    startX = e.clientX;
    startY = e.clientY;

    document.addEventListener('mousemove', mouseMove);
    document.addEventListener('mouseup', mouseUp);
}

function mouseMove(e) {
    if (tutulanblok) {
        let farkX = startX - e.clientX;
        let farkY = startY - e.clientY;

        startX = e.clientX;
        startY = e.clientY;

        tutulanblok.style.left = (tutulanblok.offsetLeft - farkX) + 'px';
        tutulanblok.style.top = (tutulanblok.offsetTop - farkY) + 'px';
    } else {
        return;
    }
}

function mouseUp() {
    if (!tutulanblok || !Cop) return;

    let blokkord = tutulanblok.getBoundingClientRect();
    let copkord = Cop.getBoundingClientRect();

    let sol = tutulanblok.offsetLeft;
    let ust = tutulanblok.offsetTop;

    let dogrukonumx = Math.round(sol / 40) * 40;
    let dogrukonumy = Math.round(ust / 40) * 40;

    tutulanblok.style.left = dogrukonumx + 'px';
    tutulanblok.style.top = dogrukonumy + 'px';

    if (blokkord.right < copkord.left || blokkord.left > copkord.right || blokkord.bottom < copkord.top || blokkord.top > copkord.bottom) {
        ustuste = false;
    } else {
        ustuste = true;
    }

    if (ustuste) {
        let dbId = tutulanblok.dataset.id;
        tutulanblok.remove();
        ses3.play();
        fetch('http://localhost:8080/api/v1/todos/' + dbId, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + sessionStorage.getItem('lego_token')
            }
        });
    } else {
        ses2.play();
        let dbId = tutulanblok.dataset.id;
        let yazi = tutulanblok.innerText;
        let x = dogrukonumx + 'px';
        let y = dogrukonumy + 'px';
        let renk = tutulanblok.classList.contains('yesilblok');
        let newTitle = JSON.stringify({ yazi: yazi, x: x, y: y });
        fetch('http://localhost:8080/api/v1/todos/' + dbId, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + sessionStorage.getItem('lego_token')
            },
            body: JSON.stringify({ title: newTitle, completed: renk })
        });
    }
    Cop.remove();
    Cop = null;
    tutulanblok = null;

    document.removeEventListener('mousemove', mouseMove);
    document.removeEventListener('mouseup', mouseUp);
}

window.addEventListener('load', () => {
    girisKontrolEt();
});