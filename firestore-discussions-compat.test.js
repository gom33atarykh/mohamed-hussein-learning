const fs = require("fs");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} = require("@firebase/rules-unit-testing");

const { doc, getDoc, setDoc, deleteDoc } = require("firebase/firestore"); 


async function main() {
  const testEnv = await initializeTestEnvironment({

    projectId: "mohamed-hussein-learning",
firestore: {
      host: "127.0.0.1",
      port: 8080,

rules: fs.readFileSync("firestore-discussions.rules", "utf8")      

    }
  });
await testEnv.clearFirestore();
  try {
    const student = testEnv.authenticatedContext("student1", {
      email: "student@example.com",
      email_verified: true
    }).firestore();

    const admin = testEnv.authenticatedContext("admin1", {
      email: "mohamedgom@gmail.com",
      email_verified: true
    }).firestore();

    await assertSucceeds(
      setDoc(doc(admin, "resources", "test1"), {
        title: "اختبار مورد"
      })
    );

    await assertSucceeds(
      getDoc(doc(student, "resources", "test1"))
    );

    await assertFails(
      setDoc(doc(student, "resources", "test2"), {
        title: "محاولة طالب"
      })
    );

await assertSucceeds(
  setDoc(doc(admin, "activities", "activity1"), {
    title: "اختبار النشاط",
    question: "ما أهمية الموقع الجغرافي؟",
    type: "text",
    status: "open",
    createdBy: "admin1"
  })
);

console.log("نجح إنشاء النشاط بواسطة المدير.");

await assertSucceeds(
  setDoc(doc(student, "users", "student1"), {
    uid: "student1",
    name: "طالب تجريبي",
    email: "student@example.com",
    lastSeen: new Date()
  })
);


console.log("نجح إنشاء الطالب لملفه الشخصي.");

// اختبارات حماية إجابات التصويت

await assertFails(
  setDoc(doc(student, "activities", "activity1", "responses", "student2"), {
    uid: "student2",
    name: "طالب آخر",
    choice: 1,
    createdAt: new Date()
  })
);

console.log("24- نجح منع الطالب من التصويت بمعرف طالب آخر.");

await assertFails(
  setDoc(doc(student, "activities", "activity1", "responses", "student1"), {
    uid: "student1",
    name: "طالب تجريبي",
    choice: 1,
    isAdmin: true
  })
);

console.log("25- نجح منع إضافة حقل إداري غير مصرح به.");


await assertFails(
  getDoc(doc(student, "activities", "activity1", "responses", "student2"))
);

console.log("نجح منع الطالب من قراءة إجابة طالب آخر.");

await assertSucceeds(
  getDoc(doc(admin, "activities", "activity1", "responses", "student1"))
);

console.log("نجح السماح للمدير بقراءة إجابة الطالب.");


await assertFails(
  setDoc(doc(student, "activities", "activity2"), {
    title: "نشاط غير مصرح",
    question: "اختبار",
    status: "open"
  })
);

console.log("نجح منع الطالب من إنشاء نشاط.");



await assertSucceeds(
  getDoc(doc(student, "users", "student1"))
);

console.log("15- نجح الطالب في قراءة ملفه الشخصي.");

await assertFails(
  setDoc(doc(student, "users", "student1"), {
    uid: "student1",
    name: "طالب تجريبي",
    email: "student@example.com",
    lastSeen: new Date(),
    isAdmin: true
  })
);

console.log("26- نجح منع الطالب من إضافة صلاحية إدارية.");

await assertFails(
  setDoc(doc(student, "users", "student1"), {
    uid: "admin1",
    name: "طالب تجريبي",
    email: "student@example.com",
    lastSeen: new Date()
  })
);

console.log("27- نجح منع الطالب من تغيير معرّف هويته.");


await assertFails(
  getDoc(doc(student, "users", "student2"))
);

console.log("16- نجح منع الطالب من قراءة ملف طالب آخر.");

await assertSucceeds(
  getDoc(doc(admin, "users", "student1"))
);

console.log("17- نجح السماح للمدير بقراءة ملف الطالب.");

// اختبار حذف الموارد

console.log("بدأ اختبار حذف الموارد.");

await assertFails(
  deleteDoc(doc(student, "resources", "test1"))
);
console.log("21- نجح منع الطالب من حذف المورد.");

await assertSucceeds(
  deleteDoc(doc(admin, "resources", "test1"))
);
console.log("22- نجح المدير في حذف المورد.");

// اختبار الحظر
await assertSucceeds(
  setDoc(doc(admin, "blockedUsers", "student1"), {
    reason: "اختبار الحظر"
  })
);
console.log("18- نجح المدير في حظر الطالب.");

await assertFails(
  getDoc(doc(student, "resources", "test1"))
);
console.log("19- نجح منع الطالب المحظور من قراءة الموارد.");


await assertFails(
  getDoc(doc(student, "activities", "activity1"))
);
console.log("20- نجح منع الطالب المحظور من قراءة الأنشطة.");

// حذف النشاط بواسطة المدير
await assertSucceeds(
  deleteDoc(doc(admin, "activities", "activity1"))
);
console.log("23- نجح المدير في حذف النشاط.");

console.log("اكتملت اختبارات الموارد والأنشطة والمستخدمين.");

  } finally {
    await testEnv.cleanup();
  }
}

main().catch(error => {
  console.error("فشل الاختبار:", error);
  process.exit(1);
});