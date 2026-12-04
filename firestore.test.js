const fs = require("fs");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} = require("@firebase/rules-unit-testing");

const { doc, getDoc, setDoc } = require("firebase/firestore");

async function main() {
  const testEnv = await initializeTestEnvironment({
    projectId: "mohamed-hussein-learning",
firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: fs.readFileSync("firestore-new.rules", "utf8")
    }
  });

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

    console.log("نجح اختبار صلاحيات المدير والطالب.");

  } finally {
    await testEnv.cleanup();
  }
}

main().catch(error => {
  console.error("فشل الاختبار:", error);
  process.exit(1);
});