🔐 RBAC + Policy Engine

This project is a basic implementation of **Role-Based Access Control (RBAC)** with a simple policy system.
It controls what actions a user can perform based on their assigned role.

---

📌 Overview

In many applications, different users should have different levels of access.
This project demonstrates how roles like **Admin, Manager, and User** can be used to restrict or allow actions.

---

 ⚙️ Features

* Role-based access control (Admin, Manager, User)
* Policy-based permission checking
* Separate API routes for modular design
* Simple and easy-to-understand backend

---

🛠️ Tech Stack

* Node.js
* Express.js
* TypeScript

---
 📂 Project Structure

```
src/
 ├── routes/
 │    ├── auth.ts
 │    ├── users.ts
 │    ├── students.ts
 │    ├── policies.ts
 │
 ├── rbac.ts
 ├── policy.ts
 ├── server.ts
```

---

 🚀 How to Run

1. Clone the repository:

```
git clone https://github.com/shivanshu005/RBAC.git
cd RBAC
```

2. Install dependencies:

```
npm install
```

3. Run the project:

```
npm run dev
```

---
## 📌 Future Improvements

* Add database (MongoDB/MySQL)
* Implement JWT authentication
* Build frontend UI
* Add more advanced policies

---

## 👨‍💻 Author

Shivanshu Goyal

