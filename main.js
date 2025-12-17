const express = require("express");
const app = express();
const fs = require("fs");
const path = require("path");

const port = 3000;
app.use(express.json());

const DATA_FILE = path.join(__dirname, "User.json");

/* Helpers */
function readUsers() {
  const data = fs.readFileSync(DATA_FILE, "utf8");
  return JSON.parse(data);
}

function writeUsers(users) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2), "utf8");
}

/* POST /users → Add new user */
app.post("/users", (req, res, next) => {
  const { name, email, age } = req.body;
  const users = readUsers();

  const emailExists = users.find((u) => u.email === email);
  if (emailExists) {
    return res.json({ message: "Email already exists." });
  }

  const newUser = {
    id: users.length ? users[users.length - 1].id + 1 : 1,
    name,
    age,
    email,
  };

  users.push(newUser);
  writeUsers(users);

  res.json({ message: "User added successfully." });
});
/* PATCH /user/:id → Update user by ID */
app.patch("/user/:id", (req, res, next) => {
  const { id } = req.params;
  const users = readUsers();

  const user = users.find((u) => u.id == id);
  if (!user) {
    return res.json({ message: "User ID not found." });
  }

  const { name, age, email } = req.body;
  if (name !== undefined) user.name = name;
  if (age !== undefined) user.age = age;
  if (email !== undefined) user.email = email;

  writeUsers(users);
  res.json({ message: "User updated successfully." });
});

/* DELETE /user/:id → Delete user by ID */
app.delete("/user/:id", (req, res, next) => {
  const { id } = req.params;
  const users = readUsers();
  const index = users.findIndex((u) => u.id == id);
  if (index === -1) {
    return res.json({ message: "User ID not found." });
  }

  users.splice(index, 1);
  writeUsers(users);

  res.json({ message: "User deleted successfully." });
});

/* GET /user/getByName?name= → Get user by name */
app.get("/user/getByName", (req, res, next) => {
  const { name } = req.query;
  const users = readUsers();

  const user = users.find((u) => u.name === name);
  if (!user) {
    return res.json({ message: "User not found." });
  }

  res.json(user);
});
/* GET /user */
app.get("/user", (req, res) => {
  const users = readUsers();
  res.json(users);
});


//Filter Users By Minimum Age
app.get("/user/filter", (req, res) => {
  const { minAge } = req.query;
  const users = readUsers();

  if (!minAge) {
    return res.json({ message: "minAge query is required." });
  }

  const filteredUsers = users.filter(
    (user) => user.age >= Number(minAge)
  );

  res.json(filteredUsers);
});
//Get User By ID
app.get("/user/:id", (req, res, next) => {
    const { id } = req.params;
    const users = readUsers();
  
    const user = users.find((u) => u.id == id);
    if (!user) {
      return res.json({ message: "User ID not found." });
    }
    res.json(user);
    });

app.listen(port, () => {
  console.log(`Server is running on port ${port} 🚀`);
});
