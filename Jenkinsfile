// Optional bonus: same pipeline in Jenkins (Declarative Pipeline).
// The primary CI/CD for this assignment is GitHub Actions
// (.github/workflows/ci-cd.yml). This Jenkinsfile mirrors it for
// teams that run Jenkins, matching the author's Jenkins project work.
pipeline {
    agent any
    environment {
        IMAGE = "accuknox-devops-app"
        TAG   = "${env.BUILD_NUMBER}"
    }
    stages {
        stage('Checkout') { steps { checkout scm } }
        stage('Test') {
            steps {
                sh 'cd app && npm install --no-audit --no-fund && npm test'
                sh 'python3 -m py_compile scripts/*.py'
            }
        }
        stage('Build Docker Image') {
            steps { sh 'docker build -t ${IMAGE}:${TAG} -t ${IMAGE}:latest .' }
        }
        stage('Push Image') {
            steps {
                // Configure a Docker Hub credential named "dockerhub-creds".
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
                    sh 'echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin'
                    sh 'docker tag ${IMAGE}:${TAG} $DH_USER/${IMAGE}:${TAG}'
                    sh 'docker push $DH_USER/${IMAGE}:${TAG}'
                }
            }
        }
        stage('Deploy to Kubernetes') {
            steps {
                sh 'kubectl apply -f k8s/'
                sh 'kubectl -n accuknox-assignment rollout status deployment/accuknox-devops-app --timeout=120s'
            }
        }
    }
    post {
        success { echo 'Pipeline succeeded: image pushed and deployment rolled out.' }
        failure { echo 'Pipeline failed: check the stage logs above.' }
    }
}
