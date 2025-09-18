import React, {useState} from "react";
import "./QuizCreationModal"

export default function QuizCreationModal() {
    const [modal, setModal] = useState(false);
    
    const toggleModal = () => {
        setModal(!modal);
    }

    return (
        <>
            <button
            onClick = {toggleModal}>
                Create Quiz
            </button>

            <div class="mb-3">
                <label for="exampleFormControlInput1" class="form-label">Enter a question...</label>
                <input type="email" class="form-control" id="exampleFormControlInput1" placeholder="name@example.com"/>
            </div>
            <div class="mb-3">
                <label for="exampleFormControlTextarea1" class="form-label">Example textarea</label>
                <textarea class="form-control" id="exampleFormControlTextarea1" rows="3"></textarea>
            </div>

            {modal && (
                <div className = "modal">
                    <div 
                    onClick = {toggleModal}
                    className = "overlay"></div>
                    <div className = "modal-content">
                        <h2>Hello Modal</h2>
                        <p>
                            in the matrix, there is only modal
                        </p>
                        <button 
                        className = 'close-modal'
                        onClick = {toggleModal}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}