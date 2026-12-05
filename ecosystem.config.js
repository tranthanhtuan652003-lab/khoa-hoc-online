module.exports = {
    apps: [
        {
            name: 'short;earning.fitlhu',
            cwd: './',
            script: 'node_modules/next/dist/bin/next',
            args: 'start -p 3155',
            env: {
                NODE_ENV: 'production'
            }
        }
    ]
};