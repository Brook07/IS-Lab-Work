# Information Security Lab Reports

A small collection of interactive information security lab reports. Open `index.html` directly in a browser or host the folder with a static web server.

## Labs

- **Lab 1: Caesar Cipher**: Bitwise alphabet indexing, configurable positive or negative shift, and per-character output steps.
- **Lab 2: Rail Fence Cipher**: Two-rail transposition with a visual rail arrangement and encryption/decryption controls.

## Structure

```text
index.html
style.css
labs/
	lab1/
		lab1.html
		caesar.js
	lab2/
		lab2.html
		rail-fence.js
```

To add another report, create a folder such as `labs/lab3/`, add its HTML page and JavaScript file, and link it from the root `index.html`. Lab pages share the root stylesheet using `../../style.css`.
