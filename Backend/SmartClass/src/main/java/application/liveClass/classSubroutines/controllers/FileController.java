package application.liveClass.classSubroutines.controllers;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/files")
public class FileController {

	// Used for liveclass websocket. Uploading files not working properly yet.
	// private final FileStorageService fileStorageService;
	// @Autowired
	// public FileController(FileStorageService fileStorageService) {
	//     this.fileStorageService = fileStorageService;
	// }

	@PostMapping("/upload")
	public ResponseEntity<String> uploadFile(@RequestParam("file") MultipartFile file) {
		// Stub: implement file saving logic here
		if (file.isEmpty()) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("No file uploaded");
		}
		// fileStorageService.save(file); // Uncomment if you implement service
		return ResponseEntity.ok("File uploaded: " + file.getOriginalFilename());
	}
}
