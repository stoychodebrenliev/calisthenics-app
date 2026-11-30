# Calisthenics Skill Coach

**React Native / Expo — SoftUni React Native Exam Project**

Calisthenics Skill Coach is a mobile fitness application for people learning bodyweight skills. Users can explore calisthenics exercises, study technique tips and common mistakes, follow skill progressions, and record their own workouts. The app uses Supabase for authentication, data, and profile-picture storage.

## Android APK — Install the App

**APK download:** **[ADD THE WORKING APK DOWNLOAD LINK HERE AFTER THE EAS BUILD FINISHES]**

To install on an Android phone:

1. Open the APK link and download the `.apk` file.
2. Open the downloaded file and allow installation from that source if Android asks.
3. Install and launch **Calisthenics Skill Coach**.
4. Register or log in. An internet connection is needed for Supabase-backed features.

> Before submitting, replace the placeholder above with a working APK artifact link, and test the installed APK on an Android device. The build was still in progress when this README was prepared.

## Main Features

- Register, log in, log out, and restore an existing user session.
- Explore calisthenics skills and open detailed skill information.
- Read technique tips, common mistakes, and ordered progressions.
- Open details for individual progressions.
- Create, view, edit, and delete personal workout records.
- Choose workout skill, date, duration, and completion status.
- See recent workouts on Home and pull down to refresh them.
- Upload a profile picture using the device's image library.
- Access the main training screens only after authentication.

## Technology Stack

| Area | Technology |
| --- | --- |
| Mobile application | React Native, Expo |
| Navigation | React Navigation: Native Stack and Bottom Tabs |
| Backend and database | Supabase / PostgreSQL |
| Authentication | Supabase Auth |
| Profile pictures | Expo ImagePicker and Supabase Storage |
| Interface | React Native StyleSheet, Expo Vector Icons |
| Safe area and keyboard handling | `react-native-safe-area-context`, `react-native-keyboard-controller` |
| Android build | EAS Build |

## Installation and Running the Project Locally

### Requirements

- Node.js and npm.
- Expo Go on a compatible device, or an Android emulator.
- Internet access and a working Supabase project with the required data, policies, and Storage bucket.

### Install and start

```bash
# Replace the placeholder with your actual public repository URL
git clone REPLACE_WITH_YOUR_PUBLIC_REPOSITORY_URL
cd calisthenics-app
npm install
npx expo start
```

Open the development project with Expo Go or an Android emulator. Use the instructions printed in the Expo terminal.

### Supabase setup

The project reads its Supabase client configuration from `lib/supabase.js`. Check that file for the exact URL/key variable names used by this project and provide those settings in the appropriate local configuration or `.env` file. Do **not** put a Supabase `service_role` or other secret key in the application or public repository. The public client key is not a substitute for appropriate Row Level Security policies.

The Supabase backend must already contain the data needed by the application, including skills, tips, progressions, user training logs, authentication, and the profile-photo Storage bucket. This repository does not itself provision a fresh Supabase project. For a local clone, configuration of the same or an equivalent backend is required.

### Build an Android APK

The `preview` build profile in `eas.json` should contain `android.buildType: "apk"`. With EAS CLI configured, run:

```bash
eas build -p android --profile preview
```

After the build succeeds, copy the APK download URL from its Expo build page into the **Android APK** section above.

---

# Functional Guide — React Native Exam Project

## 1. Project Overview

**Application Name:** Calisthenics Skill Coach  
**Application Category / Topic:** Fitness / Training / Mobile Education

**Main Purpose:** Calisthenics Skill Coach helps beginners learn bodyweight skills through skill descriptions, technique guidance, common mistakes, and step-by-step progressions. Users can log their workouts to keep a personal history of training sessions. Supabase stores account information and training data so users can return to their records later.

## 2. User Access & Permissions

### Guest (Not Authenticated)

Guests can access the **Welcome**, **Register**, and **Login** screens. The training catalogue, workout management, and profile details are not part of the guest navigation.

### Authenticated User

Authenticated users can access the **Home**, **Skills**, **Progress**, and **Profile** sections. They can open **Skill Details**, **Progression Details**, **Profile Details**, and **Add/Edit Workout** screens. They can create, view, update, and delete their own workout records, and change their profile photo.

## 3. Authentication & Session Handling

### Authentication Flow

1. When the application starts, `App.js` calls `supabase.auth.getSession()`.
2. Until the session check finishes, the app waits before rendering its navigation.
3. If no session exists, the app displays the Welcome, Register, and Login screens.
4. After a successful login or registration that establishes a session, the authenticated navigation becomes available, opening at the main tabs.
5. The user can open the Profile menu and choose **Log Out**, which calls `supabase.auth.signOut()`.
6. `supabase.auth.onAuthStateChange()` updates the navigation when the authentication state changes.

### Session Persistence

The Supabase authentication client manages the session. On a subsequent app launch, `getSession()` restores an available valid session so the user does not have to sign in again. The exact client-side persistence adapter is configured in `lib/supabase.js`.

## 4. Navigation Structure

### Root Navigation Logic

The root **Native Stack Navigator** conditionally renders different screens depending on whether `session` exists. Guests receive only authentication routes. Authenticated users receive the main application and detail routes.

### Main Navigation

The main application uses a **Bottom Tab Navigator** with four tab entries: **Home**, **Skills**, **Progress**, and **Profile**. The Profile tab opens a menu with **My Profile** and **Log Out** actions.

### Nested Navigation

The Bottom Tabs are rendered inside the authenticated Stack screen named `MainTabs`. The root Stack also contains `ProfileDetails`, `SkillDetails`, `ProgressionDetails`, and `AddWorkout`. Navigation to detail screens passes selected objects via route parameters (for example `skill`, `progression`, and `workout`).

## 5. List → Details Flow

### List / Overview Screen

The **Skills** screen displays skill records fetched from Supabase. Users select a skill to view more information. The **Home** screen lists recent workout records for the current account and offers an **Edit** action on each displayed entry.

### Details Screen

- **Skills → Skill Details:** Navigation passes the selected `skill` object. The detail screen uses `skill.id` to request tips and ordered progressions from Supabase.
- **Skill Details → Progression Details:** Navigation passes the selected `progression` and `skill` objects, providing progression-specific guidance.
- **Home → Add/Edit Workout:** Choosing Edit passes the `workout` record to the workout form, pre-filling its saved values.

## 6. Data Source & Backend

**Backend Type:** Real backend — **Supabase** (PostgreSQL, Auth, and Storage).

Skills, skill tips, progressions, and user training logs are retrieved through Supabase queries. For example, the Skill Details screen filters tips and progressions by `skill_id` and orders them by `sort_order`. Home retrieves records belonging to the authenticated user. Supabase Storage contains uploaded profile photos.

## 7. Data Operations (CRUD)

### Read (GET)

Home calls Supabase `.select()` to fetch the current user's `training_logs`, including the linked skill name. The Skills and details screens read skill and progression-related data from the backend.

### Create (POST)

The **Add Workout** screen sends a new workout record using Supabase `.insert()`. The record includes the selected skill, workout date, duration, completion status, and current user ID.

### Update / Delete (Mutation)

- **Update:** Choosing **Edit** opens the same workout form with existing values. Saving updates the relevant record with `.update()`; Home refreshes when it becomes active again.
- **Delete:** Choosing **Delete** prompts for confirmation, then removes the record with `.delete()`. The deleted workout disappears from the visible list after success.
- **Pull-to-Refresh:** On Home, swiping down starts `RefreshControl` and refetches current workout data from Supabase.

## 8. Forms & Validation

The application validates registration and workout input before sending requests. The following are examples of validated fields:

| Field | Validation rules |
| --- | --- |
| Username | Required / cannot be blank |
| Email | Required; must match an email format |
| Password | Required and subject to minimum-length validation |
| Confirm password | Must match the password |
| Workout duration | Required and must be a usable numeric value |

The password/email checks demonstrate multiple rules applied to an individual field. The workout form uses a date picker, a skill-selection control, and a completed-status control in addition to normal text entry. Keyboard-aware layout handling and safe-area components support use on a phone.

## 9. List All Forms in the Application

- **Register form:** Username, email, password, and confirm password.
- **Login form:** Account credentials.
- **Add Workout form:** Skill, date, duration, completed status.
- **Edit Workout form:** The same inputs, pre-filled from a selected existing record.
- **Profile photo action:** Opens the device image library and uploads a selected image; this is a native picker rather than a text form.

## 10. Native Device Features

### Used Native Feature(s)

**Image Picker:** The application uses `expo-image-picker` to access photos from the device's image library.

### Usage Description

On the **Profile Details** screen, the user selects an image for their profile picture. The app uploads the chosen image to the Supabase Storage `avatars` bucket, obtains its public URL, and saves that URL to Supabase user metadata. When the profile is opened again, the saved URL is used to display the profile image. This is a genuine device capability rather than a static placeholder picture.

## 11. Typical User Flow

1. Open Calisthenics Skill Coach and register a new account or log in.
2. Browse Skills, select a calisthenics skill, and read its technique tips and common mistakes.
3. Open a progression to see more detailed exercise guidance.
4. Return to Home, choose **Add Workout**, enter the workout details, and save.
5. See the saved workout in the recent-workout list; edit or delete it if needed.
6. Pull down to refresh the Home data, or open **My Profile** to change the profile picture or log out.

## 12. Error & Edge Case Handling

- **Authentication errors:** Login/register requests surface validation or Supabase error messages instead of assuming success.
- **Network and backend errors:** Data-fetching and mutation requests check for errors. Failed save/delete operations should not be presented as successful.
- **Empty workout history:** Home displays **“No workouts yet.”** when the current user has no workouts.
- **Missing related skill:** Home displays **“Unknown Skill”** if the linked skill name is missing.
- **Refresh and navigation:** Home refetches data on focus and supports manual pull-to-refresh; protected screens are rendered only for authenticated sessions.

---

## Implementation Notes

The code uses React hooks such as `useState`, `useEffect`, `useCallback`, and `useFocusEffect`. React Navigation handles screen state and passed route objects. React Native `StyleSheet` and inline styles provide a dark UI with gold accents (`#E8C76A`). The app uses `SafeAreaView` and keyboard handling for mobile layouts.

## Final Submission Checklist

- [ ] Replace the APK placeholder with a valid, publicly accessible download link.
- [ ] Install the APK on an Android phone and test startup, login, CRUD, refresh, skills, and profile image upload.
- [ ] Replace `REPLACE_WITH_YOUR_PUBLIC_REPOSITORY_URL` with the public repository URL.
- [ ] Verify `README.md` is committed at the repository root.
- [ ] Verify at least **5 meaningful commits** spread over **3 different days**.
- [ ] Submit the public repository URL in SoftUni by the official deadline.

