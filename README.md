# ElzenMusic React Frontend

This is the Elzenmusic Frontend Website project, it includes some information, videos, music, photos, and tabs/sheets of Elzenmusic. The tabs/sheets is a storethat will be updated very often with more items. It fetch data from a Firestore database and also request stripe data from the elzenmusic-backend-node proyect.

It requires an `.env` file:
- REACT_APP_FIREBASE_API_KEY=`<REACT_APP_FIREBASE_API_KEY>`
- REACT_APP_FIREBASE_AUTH_DOMAIN=`<REACT_APP_FIREBASE_AUTH_DOMAIN>`
- REACT_APP_FIREBASE_PROJECT_ID=`<REACT_APP_FIREBASE_PROJECT_ID>`
- REACT_APP_FIREBASE_STORAGE_BUCKET=`<REACT_APP_FIREBASE_STORAGE_BUCKET>`
- REACT_APP_FIREBASE_MESSAGING_SENDER_ID=`<REACT_APP_FIREBASE_MESSAGING_SENDER_ID>`
- REACT_APP_FIREBASE_APP_ID=`<REACT_APP_FIREBASE_APP_ID>`
- REACT_APP_FIREBASE_MEASUREMENT_ID=`<REACT_APP_FIREBASE_MEASUREMENT_ID>`
- REACT_APP_SPOTIFY_CLIENT_ID=`<REACT_APP_SPOTIFY_CLIENT_ID>`
- REACT_APP_SPOTIFY_REDIRECT_URI=`<REACT_APP_SPOTIFY_REDIRECT_URI>` (optional, defaults to current page URL)

Infraestructure:
- Firestore
- Firebase

### Newsletter

The website's newsletter form is disabled by default. Before enabling it, review
the current production Firestore rules and all database consumers. The proposed
`firestore.newsletter.rules` allows public reads of `tablatura`, validates
anonymous newsletter submissions, and denies client reads, updates and deletes
of subscribers; it is not configured for deployment. Rules are additive: adding
this collection rule alongside an existing broad allow rule will not protect it.
Test the complete rules in the Firestore emulator and publish them only after
reviewing their effect on existing clients. Verify that anonymous reads of
`newsletter_subscribers` are denied before collecting addresses.

For spam mitigation, register the web app with Firebase App Check using
reCAPTCHA Enterprise and set `REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY` to its
public site key in the deployment environment. Deploy the site with the form
still disabled and check App Check metrics before enforcing it for Firestore;
enforcement affects all clients of that database. The production reCAPTCHA key
must allow the site's domains; use a separate debug setup for local development.
App Check helps reduce abuse but does not replace rate limiting or eliminate
spam. Review reCAPTCHA quotas and possible charges.

After confirming the database is protected and App Check is working, set
`REACT_APP_NEWSLETTER_ENABLED=true` and rebuild. The production GitHub Actions
workflow enables the form and requires the public site key in the `prod`
environment variable `REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY`. The form remains
disabled if the site key is absent. It only records subscriptions; it does not
send email or deduplicate addresses. Handle unsubscribe and deletion requests
from the contact page manually.



This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)


# Firebase changing environment for deployment

### `firebase use dev or alias name.`