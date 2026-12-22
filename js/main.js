var contactProfileImg = document.getElementById("photoInput");
var contactFullName = document.getElementById("fullName");
var contactPhoneNumber = document.getElementById("phoneNumber");
var contactEmailAddress = document.getElementById("emailAddress");
var contactHomeaddress = document.getElementById("address");
var contactGroupCategory = document.getElementById("group");
var contactNotes = document.getElementById("notes");
var contactIsFavorite = document.getElementById("isFavorite");
var contactIsEmergency = document.getElementById("isEmergency");
var searchInput = document.getElementById("searchInput");
 var currentIndex ;
var allContacts = []

if(localStorage.getItem("allContacts") != null){
  allContacts = JSON.parse(localStorage.getItem("allContacts"))
}else{
  allContacts = [] ;
}

var AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#3b82f6,#2563eb)",
  "linear-gradient(135deg,#8b5cf6,#9333ea)",
  "linear-gradient(135deg,#10b981,#0d9488)",
  "linear-gradient(135deg,#f43f5e,#ec4899)",
  "linear-gradient(135deg,#f59e0b,#ea580c)",
  "linear-gradient(135deg,#06b6d4,#2563eb)",
  "linear-gradient(135deg,#6366f1,#8b5cf6)",
  "linear-gradient(135deg,#d946ef,#ec4899)"
];

function avatarGradient(name) {
  return AVATAR_GRADIENTS[name.length % AVATAR_GRADIENTS.length];
}

function addContact() {
  var okName = contactValidation(contactFullName);
  var okPhone = contactValidation(contactPhoneNumber);

  if (contactEmailAddress.value.trim() !== "") {
    contactValidation(contactEmailAddress);
  }
  if (contactHomeaddress.value.trim() !== "") {
    contactValidation(contactHomeaddress);
  }

  if (!okName || !okPhone) {
    return;
  }



  var duplicate = allContacts.filter(function (c) { return c.phone === contactPhoneNumber.value.trim(); })[0];
  if (duplicate) {
    Swal.fire({ icon: 'error', title: 'Duplicate Phone Number', text: 'A contact with this phone number already exists: ' + duplicate.name });
    return;
  }

  var userDetails = {
    img: contactProfileImg.files[0] ? "./imgs/" + contactProfileImg.files[0].name : "",
    name: contactFullName.value,
    phone: contactPhoneNumber.value,
    email: contactEmailAddress.value,
    address: contactHomeaddress.value,
    categ: contactGroupCategory.value,
    notes: contactNotes.value,
    fav: contactIsFavorite.checked,
    emergency: contactIsEmergency.checked
  }
  allContacts.push(userDetails)
  localStorage.setItem("allContacts",  JSON.stringify(allContacts))
  contactsReset()
  displayUsers();
  var modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("addContactModal"));
  modal.hide()
  Swal.fire({ icon: 'success', title: 'Added!', text: 'Contact has been added successfully.', timer: 1500, showConfirmButton: false });

}

function displayUsers(list) {
  list = list || allContacts;
  var userCard = '' ;
  
  for (var i = 0; i < list.length; i++) {
    var parts = list[i].name.trim().split(" ");
    var initials = parts[0][0];
    if (parts.length > 1) { 
      initials += parts[parts.length - 1][0]; 
    }
    var realIndex = allContacts.indexOf(list[i]);
    var avatarClass = 'contact-avatar';
    if (list[i].fav) { avatarClass += ' favorite'; }
    if (list[i].emergency) { avatarClass += ' emergency'; }
    var avatarHtml = initials + (list[i].img ? '<img src="' + list[i].img + '" alt="' + list[i].name + '" onerror="this.remove()">' : '');
    userCard += `
        <div class="col-md-6">
                    <div class="contact-card">
                      <div class="contact-header">
                        <div class="${avatarClass}" style="background: ${avatarGradient(list[i].name)}">
                        ${avatarHtml}
                        </div>
                        <div class="contact-info">
                          <h4>${list[i].name}</h4>
                        </div>
                      </div>
                      <div class="contact-details">
                        <div class="contact-detail phone">
                          <i class="fas fa-phone"></i>
                          <span>${list[i].phone}</span>
                        </div>
                        <div class="contact-detail email">
                          <i class="fas fa-envelope"></i>
                          <span>${list[i].email || ''}</span>
                        </div>
                        <div class="contact-detail address">
                          <i class="fas fa-map-marker-alt"></i>
                          <span>${list[i].address}</span>
                        </div>
                      </div>
                      <div class="contact-tags">
                        <span class="tag ${list[i].categ}">${list[i].categ || ""}</span>
                        ${list[i].emergency ? '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>' : ""}
                      </div>
                      <div class="contact-actions">
                        <a class="contact-action call" title="Call" href="tel:${list[i].phone}">
                          <i class="fas fa-phone"></i>
                        </a>
                        ${list[i].email ? `<a class="contact-action email" title="Email" href="mailto:${list[i].email}">
                          <i class="fas fa-envelope"></i>
                        </a> `: "" } 
                        <button class="contact-action favorite ${list[i].fav ? "active" : ""}" title="Favorite" onclick="toggleFav(${i})">
                          <i class="far fa-star"></i>
                        </button>
                        <button class="contact-action emergency ${list[i].emergency ? "active" :""}" title="Emergency" onclick="toggleEmg(${i})" >
                          <i class="far fa-heart"></i>
                        </button>
                        <button class="contact-action" title="Edit" onclick="setFormForUpdate(${i})">
                          <i class="fas fa-edit"></i>
                        </button>
                        <button class="contact-action delete" title="Delete" onclick="delContact(${i})">
                          <i class="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
        `
  }
  
  document.getElementById("rowData").innerHTML = userCard
  document.getElementById("totalContacts").innerText = allContacts.length;
  document.getElementById("contactsCount").innerText = allContacts.length;

    var favs = allContacts.filter(function (x) { return x.fav; });
    var emgs = allContacts.filter(function (x) { return x.emergency; });



document.getElementById("favoritesCount").innerText = favs.length;
document.getElementById("emergencyCount").innerText = emgs.length;


function sidebarCards(arr, btnClass){
  var sectionClass = btnClass === "emergency-call" ? "is-emergency" : "is-favorite";
  var cards = "";
  for(var i = 0; i < arr.length; i++){
    var parts = arr[i].name.trim().split(" ");
    var initials = parts[0][0];
    if (parts.length > 1) { 
      initials += parts[parts.length - 1][0]; 
    }
    var bg = avatarGradient(arr[i].name);
    cards += `<div class="sidebar-contact-card ${sectionClass}">
                    <div class="sidebar-contact-avatar" style="background: ${bg}">
                    ${initials}
                    </div>
                    <div class="sidebar-contact-info">
                      <h5>${arr[i].name}</h5>
                      <p>${arr[i].phone}</p>
                    </div>
                    <button class="sidebar-call-btn ${btnClass}">
                      <i class="fas fa-phone"></i>
                    </button>
                </div>
            `
  }
  return cards;
}
  document.getElementById("favoritesList").innerHTML = sidebarCards(favs, "favorites-call");
  document.getElementById("emergencyList").innerHTML = sidebarCards(emgs, "emergency-call");
}



function contactsReset(){
 contactProfileImg.value = ""
  contactFullName.value = "";
  contactPhoneNumber.value = "";
  contactEmailAddress.value = "";
  contactHomeaddress.value = "";
  contactGroupCategory.value = "";
  contactNotes.value = "";
  contactIsFavorite.checked = false;
  contactIsEmergency.checked = false; 


  contactFullName.classList.remove("is-valid", "is-invalid");
  contactPhoneNumber.classList.remove("is-valid", "is-invalid");
  contactEmailAddress.classList.remove("is-valid", "is-invalid");
  contactHomeaddress.classList.remove("is-valid", "is-invalid");
}

function contactPrep(){
  contactsReset()
  document.getElementById("updateContactBtn").classList.add("d-none")
  document.getElementById("saveContactBtn").classList.remove("d-none")
}

function delContact(index){

  var target = allContacts[index];

  Swal.fire({
    title: 'Delete Contact?',
    text: 'Are you sure you want to delete ' + target.name + '? This action cannot be undone.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel'
  }).then(function (result) {
    if (result.isConfirmed) {
      allContacts.splice(index, 1);
      localStorage.setItem("allContacts", JSON.stringify(allContacts));
      displayUsers();
      Swal.fire({ icon: 'success', title: 'Deleted!', text: 'Contact has been deleted.', timer: 1500, showConfirmButton: false });
    }
  });
}


function setFormForUpdate(index){
  currentIndex=index

  // contactProfileImg.files[0] ? "./imgs/" + contactProfileImg.files[0].name : allContacts[currentIndex].img;  
  contactFullName.value =allContacts[index].name ;
  contactPhoneNumber.value =allContacts[index].phone ;
  contactEmailAddress.value =allContacts[index].email ;
  contactHomeaddress.value =allContacts[index].address ;
  contactGroupCategory.value =allContacts[index].categ ;
  contactNotes.value =allContacts[index].notes ;
  contactIsFavorite.checked =allContacts[index].fav ;
  contactIsEmergency.checked=allContacts[index].emergency;  

  var modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("addContactModal"));
  modal.show();
  document.getElementById("saveContactBtn").classList.add("d-none")
  document.getElementById("updateContactBtn").classList.remove("d-none")


}

function updateContact(){

  var okName = contactValidation(contactFullName);
  var okPhone = contactValidation(contactPhoneNumber);

  if (contactEmailAddress.value.trim() !== "") {
    contactValidation(contactEmailAddress);
  }
  if (contactHomeaddress.value.trim() !== "") {
    contactValidation(contactHomeaddress);
  }

  if (!okName || !okPhone) {
    return;
  }

  var duplicate = allContacts.filter(function (c, idx) {
    return idx !== currentIndex && c.phone === contactPhoneNumber.value.trim();
  })[0];
  if (duplicate) {
    Swal.fire({ icon: 'error', title: 'Duplicate Phone Number', text: 'A contact with this phone number already exists: ' + duplicate.name });
    return;
  }

  allContacts[currentIndex].img = contactProfileImg.files[0] ? "./imgs/" + contactProfileImg.files[0].name : allContacts[currentIndex].img;
  allContacts[currentIndex].name = contactFullName.value;
  allContacts[currentIndex].phone = contactPhoneNumber.value;
  allContacts[currentIndex].email = contactEmailAddress.value;
  allContacts[currentIndex].address = contactHomeaddress.value;
  allContacts[currentIndex].categ = contactGroupCategory.value;
  allContacts[currentIndex].notes = contactNotes.value;
  allContacts[currentIndex].fav = contactIsFavorite.checked;
  allContacts[currentIndex].emergency = contactIsEmergency.checked;

  localStorage.setItem("allContacts", JSON.stringify(allContacts));
  displayUsers()
  contactsReset()
  document.getElementById("updateContactBtn").classList.add("d-none")
  document.getElementById("saveContactBtn").classList.remove("d-none")

  var modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("addContactModal"));
  modal.hide()
  Swal.fire({ icon: 'success', title: 'Updated!', text: 'Contact has been updated successfully.', timer: 1500, showConfirmButton: false });
} 

function searchContacts(){
   var  terms = searchInput.value.toLowerCase()
   var sResult = ''
  for (var i = 0 ; i < allContacts.length ; i++) {
     var parts = allContacts[i].name.trim().split(" ");
    var initials = parts[0][0];
    if (parts.length > 1) { 
      initials += parts[parts.length - 1][0]; 
    }
    if(allContacts[i].name.toLowerCase().includes(terms) ||  allContacts[i].phone.includes(terms) || (allContacts[i].email || "").toLowerCase().includes(terms)){
         
    var avatarClass = 'contact-avatar';
    if (allContacts[i].fav) { avatarClass += ' favorite'; }
    if (allContacts[i].emergency) { avatarClass += ' emergency'; }
    var avatarHtml = initials + (allContacts[i].img ? '<img src="' + allContacts[i].img + '" alt="' + allContacts[i].name + '" onerror="this.remove()">' : '');
         sResult += `
        <div class="col-md-6">
                    <div class="contact-card">
                      <div class="contact-header">
                        <div class="${avatarClass}" style="background: ${avatarGradient(allContacts[i].name)}">
                           ${avatarHtml}
                        </div>
                        <div class="contact-info">
                          <h4>${allContacts[i].name}</h4>
                        </div>
                      </div>
                      <div class="contact-details">
                        <div class="contact-detail phone">
                          <i class="fas fa-phone"></i>
                          <span>${allContacts[i].phone}</span>
                        </div>
                        <div class="contact-detail email">
                          <i class="fas fa-envelope"></i>
                          <span>${allContacts[i].email || ''}</span>
                        </div>
                        <div class="contact-detail address">
                          <i class="fas fa-map-marker-alt"></i>
                          <span>${allContacts[i].address}</span>
                        </div>
                      </div>
                      <div class="contact-tags">
                        <span class="tag ${allContacts[i].categ}">${allContacts[i].categ || ""}</span>
                        ${allContacts[i].emergency ? '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>' : ""}
                      </div>
                      <div class="contact-actions">
                        <a class="contact-action call" title="Call" href="tel:${allContacts[i].phone}">
                          <i class="fas fa-phone"></i>
                        </a>
                        ${allContacts[i].email ? `<a class="contact-action email" title="Email" href="mailto:${allContacts[i].email}">
                          <i class="fas fa-envelope"></i>
                        </a> `: "" } 
                        <button class="contact-action favorite ${allContacts[i].fav ? "active" : ""}" title="Favorite" onclick="toggleFav(${i})">
                          <i class="far fa-star"></i>
                        </button>
                        <button class="contact-action emergency ${allContacts[i].emergency ? "active" :""}" title="Emergency" onclick="toggleEmg(${i})" >
                          <i class="far fa-heart"></i>
                        </button>
                        <button class="contact-action" title="Edit" onclick="setFormForUpdate(${i})">
                          <i class="fas fa-edit"></i>
                        </button>
                        <button class="contact-action delete" title="Delete" onclick="delContact(${i})">
                          <i class="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
        `
    }
  }

    document.getElementById("rowData").innerHTML = sResult

}


function toggleFav(index) {
  allContacts[index].fav = !allContacts[index].fav;
  localStorage.setItem("allContacts", JSON.stringify(allContacts));
  displayUsers();
}
function toggleEmg(index) {
  allContacts[index].emergency = !allContacts[index].emergency;
  localStorage.setItem("allContacts", JSON.stringify(allContacts));
  displayUsers();
}




function contactValidation(elem){
  var val = elem.value;
  var id = elem.id;

  var regex = {
    fullName: /^[ء-يa-zA-Z\s'\-]{3,50}$/,
    phoneNumber: /^01[0125][0-9]{8}$/,
    emailAddress: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    address: /^[ء-يa-zA-Z0-9\s,.\-]{5,100}$/
  };

  if (!regex[id]) {
    return;
  }

  if (regex[id].test(val)) {
    elem.classList.add("is-valid");
    elem.classList.remove("is-invalid");
    return true;
  } else {
    elem.classList.add("is-invalid");
    elem.classList.remove("is-valid");
    return false;
  }
}


displayUsers()