
# 🎓 Online Examination & Quiz System

## **📌 About the Project**

The **Online Examination & Quiz System** is a web-based application developed to conduct online examinations. Students can register, log in, attend exams, and view their results.

The application provides an easy way to conduct quizzes and evaluate student performance.

## **🛠️ Technologies Used**

- **Frontend:** React.js, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **API:** REST API

## **✨ Features**

- **Student Registration** – Students can create an account.
- **Student Login** – Students can securely log in.
- **Dashboard** – View available examinations.
- **Online Exams** – Attend multiple-choice question (MCQ) exams.
- **Timer** – Time-limited examinations.
- **Auto Submission** – Automatically submits the exam when the timer expires.
- **Automatic Evaluation** – Calculates marks based on submitted answers.
- **Result Display** – Students can view their examination results.
- **Database Storage** – Stores student details, exams, questions, and results.

## **📂 Project Structure**

```text
OnlineExamSystem/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── routes/
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## **⚙️ Installation and Setup**

### **1. Clone the Repository**

```bash
git clone https://github.com/nishaNayak4/Online-Examination-System.git
```

### **2. Setup Backend**

```bash
cd Online-Examination-System/backend
npm install
```

Configure your MySQL database connection before starting the server.

Start the backend:

```bash
node server.js
```

### **3. Setup Frontend**

Open another terminal:

```bash
cd Online-Examination-System/frontend
npm install
npm run dev
```

Open the local URL displayed in the terminal to access the application.

## **🗄️ Database**

The project uses **MySQL** to store:

- Student information
- Examination details
- Questions and options
- Student examination results

## **🚀 Future Enhancements**

- Admin dashboard for managing examinations
- Performance analytics
- Improved user interface

## **👩‍💻 Author**

**Nisha**

## **📜 License**

This project is developed for educational purposes.
