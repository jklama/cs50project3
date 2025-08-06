document.addEventListener("DOMContentLoaded", function () {
  // Use buttons to toggle between views
  document
    .querySelector("#inbox")
    .addEventListener("click", () => load_mailbox("inbox"));
  document
    .querySelector("#sent")
    .addEventListener("click", () => load_mailbox("sent"));
  document
    .querySelector("#archived")
    .addEventListener("click", () => load_mailbox("archive"));
  document.querySelector("#compose").addEventListener("click", compose_email);

  // By default, load the inbox
  load_mailbox("inbox");
});

function compose_email() {
  // Show compose view and hide other views
  document.querySelector("#emails-view").style.display = "none";
  document.querySelector("#compose-view").style.display = "block";

  // Clear out composition fields
  document.querySelector("#compose-recipients").value = "";
  document.querySelector("#compose-subject").value = "";
  document.querySelector("#compose-body").value = "";
}

function load_mailbox(mailbox) {
  // Show the mailbox and hide other views
  document.querySelector("#emails-view").style.display = "block";
  document.querySelector("#compose-view").style.display = "none";

  // Show the mailbox name
  fetch(`/emails/${mailbox}`)
    .then((response) => response.json())
    .then((emails) => {
      const container = document.querySelector("#emails-view");
      if (!container) {
        console.log("there is no container");
        return;
      }
      container.innerHTML = `<h3>${
        mailbox.charAt(0).toUpperCase() + mailbox.slice(1)
      }</h3>`;

      emails.forEach((email) => {
        const item = document.createElement("div");
        item.innerHTML = `
          <strong>${email.subject}</strong> - ${email.sender} <br>
          <small>${email.timestamp}</small>
          <button class="archiveButton" data-id="${email.id}" data-archived="${
          email.archived
        }">
  ${email.archived ? "Unarchive" : "Archive"} Email
</button>

        `;
        container.appendChild(item);
      });

      //code for adding archive button and its functionality

      document.querySelectorAll(".archiveButton").forEach((button) => {
        button.addEventListener("click", () => {
          const emailId = button.dataset.id;
          const isArchived = button.dataset.archived === "true";

          fetch(`/emails/${emailId}`, {
            method: "PUT",
            body: JSON.stringify({
              archived: !isArchived,
            }),
          }).then(() => {
            load_mailbox("inbox");
            // or 'archive' depending on context
          });
        });
      });
    });
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("compose-form");

  form.addEventListener("submit", (e) => {
    e.preventDefault(); // prevent form reload
    console.log("button clicked");
    const recipients = document.getElementById("compose-recipients").value;
    const subject = document.getElementById("compose-subject").value;
    const body = document.getElementById("compose-body").value;

    fetch("/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": getCookie("csrftoken"),
      },
      body: JSON.stringify({
        recipients: recipients,
        subject: subject,
        body: body,
      }),
    })
      .then((res) => res.json())
      .then((result) => {
        alert(result.message || result.error);
      });
  });

  // CSRF helper for Django
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== "") {
      const cookies = document.cookie.split(";");
      for (const cookie of cookies) {
        const trimmed = cookie.trim();
        if (trimmed.startsWith(name + "=")) {
          cookieValue = decodeURIComponent(trimmed.slice(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  }
});
