import os

def bundle_files(root_folder):
    prompt_content = ""
    for root, dirs, files in os.walk(root_folder):
        for file in files:
            file_path = os.path.join(root, file)
            print(file_path)
            if( file_path.endswith(".js") or file_path.endswith(".jsx")):
                with open(file_path, "r") as f:
                    content = f.read()
                    prompt_content += "\n\n\n\n{} ({})\n\n".format(file, file_path)
                    prompt_content += content
    with open("prompt.rst", "w") as f:
        f.write(prompt_content)

if __name__ == '__main__':
    bundle_files("./src")